// sandbox/server.js
// Air-gapped, pure-stdlib code compilation & execution runner for Nexify Examina.
// Runs on an internal Docker network (zero internet, zero DB/Redis, zero app secrets).
// Student code compiles and executes strictly as uid/gid 65534 (nobody/nogroup) inside
// isolated mode-0700 per-job directories under kernel cgroup memory/CPU/PID limits.

'use strict';

const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const vm = require('vm');

const PORT = parseInt(process.env.PORT || '6100', 10);
const MAX_CONCURRENT = Math.max(1, parseInt(process.env.SANDBOX_MAX_CONCURRENT || '3', 10));
const MAX_QUEUE_SIZE = Math.max(10, parseInt(process.env.SANDBOX_MAX_QUEUE || '60', 10));
const QUEUE_TIMEOUT_MS = Math.max(5000, parseInt(process.env.SANDBOX_QUEUE_TIMEOUT_MS || '45000', 10));
const MAX_BODY_BYTES = 1024 * 1024; // 1 MB
const MAX_SOURCE_BYTES = 200 * 1024; // 200 KB
const MAX_STDIN_BYTES = 256 * 1024; // 256 KB
const MAX_STDOUT_BYTES = 1024 * 1024; // 1 MB
const MAX_STDERR_BYTES = 256 * 1024; // 256 KB
const MAX_TEST_CASES = 25;

const UNPRIVILEGED_UID = 65534;
const UNPRIVILEGED_GID = 65534;
const TMP_ROOT = '/tmp';
const SAFE_PATH = '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin';

const GPP_PATH = fs.existsSync('/usr/bin/g++') ? '/usr/bin/g++' : null;
const GCC_PATH = fs.existsSync('/usr/bin/gcc') ? '/usr/bin/gcc' : GPP_PATH;
const PYTHON_PATH = fs.existsSync('/usr/bin/python3') ? '/usr/bin/python3' : null;
const JAVAC_PATH = fs.existsSync('/usr/bin/javac') ? '/usr/bin/javac' : null;
const JAVA_PATH = fs.existsSync('/usr/bin/java') ? '/usr/bin/java' : null;

let activeJobs = 0;
const waitQueue = [];

function sanitizeError(rawError) {
  if (!rawError) return '';
  let str = String(rawError);
  str = str.replace(/(?:\/[\w.-]+)+\/[\w.-]+\.(?:cpp|c|java|py|js)/g, 'solution');
  str = str.replace(/\/tmp\/job_[a-f0-9]+\/?/g, '');
  str = str.replace(/solution:(\d+)(?::(\d+))?:?\s*(error|warning|note)?:?/gi, (_, line, col, type) => {
    const loc = col ? `Line ${line}:${col}` : `Line ${line}`;
    return type ? `${loc} [${type}]:` : `${loc}:`;
  });
  return str.trim().slice(0, 16000);
}

function killProcessGroup(pid) {
  if (!pid) return;
  try {
    process.kill(-pid, 'SIGKILL');
  } catch (_) {
    try { process.kill(pid, 'SIGKILL'); } catch (__) {}
  }
}

function createJobDir() {
  const dir = path.join(TMP_ROOT, `job_${crypto.randomBytes(12).toString('hex')}`);
  fs.mkdirSync(dir, { mode: 0o700 });
  return dir;
}

function writeOwnedFile(dir, filename, content) {
  const fullPath = path.join(dir, filename);
  fs.writeFileSync(fullPath, content, { encoding: 'utf8', mode: 0o600 });
  fs.chownSync(fullPath, UNPRIVILEGED_UID, UNPRIVILEGED_GID);
  return fullPath;
}

function handDirToNobody(dir) {
  // Owner 65534 (nobody) gets rwx; group 0 (sandbox server) gets rx for existsSync without CAP_DAC_OVERRIDE; others get 0
  fs.chownSync(dir, UNPRIVILEGED_UID, 0);
  fs.chmodSync(dir, 0o750);
}

function cleanupJobDir(dir) {
  if (!dir || !dir.startsWith('/tmp/job_')) return Promise.resolve();
  return new Promise((resolve) => {
    const child = spawn('/bin/rm', ['-rf', dir], {
      uid: UNPRIVILEGED_UID,
      gid: UNPRIVILEGED_GID,
      stdio: 'ignore',
    });
    const timer = setTimeout(() => {
      try { child.kill('SIGKILL'); } catch (_) {}
      resolve();
    }, 3000);
    child.on('close', () => { clearTimeout(timer); resolve(); });
    child.on('error', () => { clearTimeout(timer); resolve(); });
  });
}

// Sweep any stray job directories older than 90s
setInterval(() => {
  try {
    const now = Date.now();
    for (const entry of fs.readdirSync(TMP_ROOT)) {
      if (!entry.startsWith('job_')) continue;
      const full = path.join(TMP_ROOT, entry);
      try {
        const st = fs.statSync(full);
        if (now - st.mtimeMs > 90000) {
          cleanupJobDir(full);
        }
      } catch (_) {}
    }
  } catch (_) {}
}, 30000).unref();

function safeEnv(jobDir) {
  return {
    PATH: SAFE_PATH,
    HOME: jobDir,
    TMPDIR: jobDir,
    LANG: 'C.UTF-8',
  };
}

function runCompile(cmd, args, jobDir, timeoutMs) {
  return new Promise((resolve) => {
    const start = Date.now();
    let stderr = '';
    let timedOut = false;

    let child;
    try {
      child = spawn(cmd, args, {
        cwd: jobDir,
        env: safeEnv(jobDir),
        uid: UNPRIVILEGED_UID,
        gid: UNPRIVILEGED_GID,
        detached: true,
        stdio: ['ignore', 'ignore', 'pipe'],
      });
    } catch (err) {
      return resolve({ ok: false, error: sanitizeError(err.message), timeMs: Date.now() - start });
    }

    const timer = setTimeout(() => {
      timedOut = true;
      killProcessGroup(child.pid);
    }, timeoutMs);

    child.stderr.on('data', (chunk) => {
      if (stderr.length < MAX_STDERR_BYTES) {
        stderr += chunk.toString('utf8');
      } else {
        killProcessGroup(child.pid);
      }
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      const timeMs = Date.now() - start;
      if (timedOut) {
        return resolve({ ok: false, error: 'Compilation timed out.', timeMs });
      }
      if (code !== 0) {
        return resolve({ ok: false, error: sanitizeError(stderr || `Compiler exited with code ${code}`), timeMs });
      }
      return resolve({ ok: true, timeMs });
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({ ok: false, error: sanitizeError(err.message), timeMs: Date.now() - start });
    });
  });
}

function runBinaryCase(cmd, args, jobDir, stdinText, timeoutMs, defaultMemKb) {
  return new Promise((resolve) => {
    const start = Date.now();
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let outputOverflow = false;

    let child;
    try {
      child = spawn(cmd, args, {
        cwd: jobDir,
        env: safeEnv(jobDir),
        uid: UNPRIVILEGED_UID,
        gid: UNPRIVILEGED_GID,
        detached: true,
        stdio: ['pipe', 'pipe', 'pipe'],
      });
    } catch (err) {
      return resolve({
        status: 'Runtime Error',
        judgeStatus: 'Runtime Error',
        stdout: '',
        stderr: sanitizeError(err.message),
        error: sanitizeError(err.message),
        timeMs: 0,
        memoryKb: 0,
      });
    }

    const timer = setTimeout(() => {
      timedOut = true;
      killProcessGroup(child.pid);
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString('utf8');
      if (stdout.length > MAX_STDOUT_BYTES) {
        stdout = stdout.slice(0, MAX_STDOUT_BYTES);
        outputOverflow = true;
        killProcessGroup(child.pid);
      }
    });

    child.stderr.on('data', (chunk) => {
      if (stderr.length < MAX_STDERR_BYTES) {
        stderr += chunk.toString('utf8');
      }
      if (stderr.length >= MAX_STDERR_BYTES) {
        outputOverflow = true;
        killProcessGroup(child.pid);
      }
    });

    child.on('close', (code, signal) => {
      clearTimeout(timer);
      killProcessGroup(child.pid); // Reap any lingering detached children in the job process group
      const elapsed = Date.now() - start;

      if (timedOut) {
        return resolve({
          status: 'Time Limit Exceeded',
          judgeStatus: 'Time Limit Exceeded',
          stdout,
          stderr: sanitizeError(stderr) || 'Execution timed out.',
          error: 'Time Limit Exceeded',
          timeMs: Math.max(timeoutMs, elapsed),
          memoryKb: defaultMemKb,
        });
      }
      if (outputOverflow) {
        return resolve({
          status: 'Runtime Error',
          judgeStatus: 'Output Limit Exceeded',
          stdout,
          stderr: 'Output limit exceeded.',
          error: 'Output Limit Exceeded',
          timeMs: elapsed,
          memoryKb: defaultMemKb,
        });
      }
      if (signal === 'SIGKILL' || signal === 'SIGTERM' || code !== 0) {
        const msg = sanitizeError(stderr || (signal ? `Terminated by signal ${signal}` : `Process exited with code ${code}`));
        return resolve({
          status: 'Runtime Error',
          judgeStatus: 'Runtime Error',
          stdout,
          stderr: msg,
          error: msg,
          timeMs: elapsed,
          memoryKb: defaultMemKb,
        });
      }
      return resolve({
        status: 'Success',
        judgeStatus: 'Accepted',
        stdout: stdout ? stdout.trim() : '',
        stderr: stderr ? sanitizeError(stderr) : null,
        error: null,
        timeMs: Math.max(1, elapsed),
        memoryKb: defaultMemKb,
      });
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({
        status: 'Runtime Error',
        judgeStatus: 'Runtime Error',
        stdout: '',
        stderr: sanitizeError(err.message),
        error: sanitizeError(err.message),
        timeMs: Date.now() - start,
        memoryKb: 0,
      });
    });

    let input = String(stdinText !== undefined && stdinText !== null ? stdinText : '');
    if (input && !input.endsWith('\n')) input += '\n';
    if (child.stdin) {
      child.stdin.on('error', () => {});
      try {
        child.stdin.write(input);
        child.stdin.end();
      } catch (_) {}
    }
  });
}

async function executeJob(payload) {
  const lang = String(payload.language || 'javascript').toLowerCase();
  const sourceCode = String(payload.sourceCode || '');
  const rawCases = Array.isArray(payload.testCases) && payload.testCases.length > 0
    ? payload.testCases
    : [{ stdin: '' }];
  const timeLimitMs = Math.min(5000, Math.max(100, parseInt(payload.timeLimitMs, 10) || 2000));
  const memoryLimitMb = Math.min(256, Math.max(32, parseInt(payload.memoryLimitMb, 10) || 128));

  const jobDir = createJobDir();
  try {
    let runCmd;
    let runArgs;
    let compileTimeMs = 0;
    let defaultMemKb = 15000;

    if (lang === 'cpp' || lang === 'c++' || lang === 'c') {
      const compiler = lang === 'c' ? GCC_PATH : GPP_PATH;
      if (!compiler) throw new Error(`Compiler unavailable for ${lang}`);
      const ext = lang === 'c' ? 'c' : 'cpp';
      const srcFile = writeOwnedFile(jobDir, `solution.${ext}`, sourceCode);
      const exeFile = path.join(jobDir, 'solution');
      handDirToNobody(jobDir);

      const comp = await runCompile(compiler, ['-O1', srcFile, '-o', exeFile], jobDir, 8000);
      compileTimeMs = comp.timeMs;
      if (!comp.ok || !fs.existsSync(exeFile)) {
        return { compileFailed: true, status: 'Compilation Error', judgeStatus: 'Compilation Error', error: comp.error || 'Compilation failed', compileTimeMs, results: [] };
      }
      runCmd = exeFile;
      runArgs = [];
      defaultMemKb = 12000;
    } else if (lang === 'java') {
      if (!JAVAC_PATH || !JAVA_PATH) throw new Error('Java runtime unavailable');
      let className = 'Main';
      const pubMatch = sourceCode.match(/public\s+class\s+([A-Za-z_][A-Za-z0-9_]*)/);
      const anyMatch = sourceCode.match(/class\s+([A-Za-z_][A-Za-z0-9_]*)/);
      if (pubMatch) className = pubMatch[1];
      else if (anyMatch) className = anyMatch[1];
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(className)) className = 'Main';

      const srcFile = writeOwnedFile(jobDir, `${className}.java`, sourceCode);
      handDirToNobody(jobDir);

      const comp = await runCompile(JAVAC_PATH, ['-J-Xmx96m', '-J-Xms16m', '-encoding', 'UTF-8', srcFile], jobDir, 10000);
      compileTimeMs = comp.timeMs;
      if (!comp.ok || !fs.existsSync(path.join(jobDir, `${className}.class`))) {
        return { compileFailed: true, status: 'Compilation Error', judgeStatus: 'Compilation Error', error: comp.error || 'Java compilation failed', compileTimeMs, results: [] };
      }
      const javaHeapMb = Math.min(96, Math.max(32, memoryLimitMb));
      runCmd = JAVA_PATH;
      runArgs = [`-Xmx${javaHeapMb}m`, '-Xms16m', '-XX:ActiveProcessorCount=1', `-Djava.io.tmpdir=${jobDir}`, '-cp', jobDir, className];
      defaultMemKb = 45000;
    } else if (lang === 'python' || lang === 'py' || lang === 'python3') {
      if (!PYTHON_PATH) throw new Error('Python runtime unavailable');
      const srcFile = writeOwnedFile(jobDir, 'solution.py', sourceCode);
      handDirToNobody(jobDir);

      const comp = await runCompile(PYTHON_PATH, ['-m', 'py_compile', srcFile], jobDir, 5000);
      compileTimeMs = comp.timeMs;
      if (!comp.ok) {
        return { compileFailed: true, status: 'Compilation Error', judgeStatus: 'Compilation Error', error: comp.error || 'Python syntax error', compileTimeMs, results: [] };
      }
      runCmd = PYTHON_PATH;
      runArgs = ['-u', srcFile];
      defaultMemKb = 15000;
    } else if (lang === 'javascript' || lang === 'js' || lang === 'node') {
      try {
        new vm.Script(sourceCode);
      } catch (syntaxErr) {
        return { compileFailed: true, status: 'Compilation Error', judgeStatus: 'Compilation Error', error: sanitizeError(syntaxErr.stack || syntaxErr.message), compileTimeMs: 5, results: [] };
      }
      const srcFile = writeOwnedFile(jobDir, 'solution.js', sourceCode);
      handDirToNobody(jobDir);

      const jsHeapMb = Math.min(96, Math.max(32, memoryLimitMb));
      runCmd = process.execPath;
      runArgs = [`--max-old-space-size=${jsHeapMb}`, srcFile];
      defaultMemKb = 22000;
    } else {
      return { unsupported: true, error: `Unsupported sandbox language: ${lang}` };
    }

    const results = [];
    for (const tc of rawCases) {
      const tcTimeout = Math.min(5000, Math.max(100, parseInt(tc.timeoutMs, 10) || timeLimitMs));
      const stdinText = tc.stdin !== undefined && tc.stdin !== null ? String(tc.stdin) : '';
      const r = await runBinaryCase(runCmd, runArgs, jobDir, stdinText, tcTimeout, defaultMemKb);
      results.push(r);
    }

    return { compileFailed: false, language: lang, compileTimeMs, results };
  } finally {
    await cleanupJobDir(jobDir);
  }
}

function enqueue(payload) {
  return new Promise((resolve, reject) => {
    if (waitQueue.length >= MAX_QUEUE_SIZE) {
      const err = new Error('Sandbox queue is full. Please retry shortly.');
      err.statusCode = 503;
      return reject(err);
    }
    waitQueue.push({ payload, enqueuedAt: Date.now(), resolve, reject });
    drainQueue();
  });
}

function drainQueue() {
  while (activeJobs < MAX_CONCURRENT && waitQueue.length > 0) {
    const job = waitQueue.shift();
    if (Date.now() - job.enqueuedAt > QUEUE_TIMEOUT_MS) {
      const err = new Error('Sandbox queue timeout under peak load.');
      err.statusCode = 504;
      job.reject(err);
      continue;
    }
    activeJobs++;
    executeJob(job.payload)
      .then(job.resolve)
      .catch(job.reject)
      .finally(() => {
        activeJobs--;
        drainQueue();
      });
  }
}

function sendJson(res, statusCode, body) {
  const data = JSON.stringify(body);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data),
  });
  res.end(data);
}

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    return sendJson(res, 200, {
      status: 'ok',
      activeJobs,
      queuedJobs: waitQueue.length,
      maxConcurrent: MAX_CONCURRENT,
      languages: {
        cpp: Boolean(GPP_PATH),
        c: Boolean(GCC_PATH),
        python: Boolean(PYTHON_PATH),
        java: Boolean(JAVAC_PATH && JAVA_PATH),
        javascript: true,
      },
    });
  }

  if (req.method === 'POST' && req.url === '/execute') {
    let raw = '';
    let bytes = 0;
    let aborted = false;

    req.on('data', (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_BODY_BYTES) {
        aborted = true;
        sendJson(res, 413, { error: 'Payload too large.' });
        req.destroy();
        return;
      }
      raw += chunk.toString('utf8');
    });

    req.on('end', async () => {
      if (aborted) return;
      let payload;
      try {
        payload = JSON.parse(raw || '{}');
      } catch (_) {
        return sendJson(res, 400, { error: 'Invalid JSON payload.' });
      }

      if (typeof payload.sourceCode !== 'string' || Buffer.byteLength(payload.sourceCode, 'utf8') > MAX_SOURCE_BYTES) {
        return sendJson(res, 400, { error: 'Source code missing or exceeds 200KB limit.' });
      }
      if (Array.isArray(payload.testCases)) {
        if (payload.testCases.length > MAX_TEST_CASES) {
          return sendJson(res, 400, { error: `Maximum ${MAX_TEST_CASES} test cases per execution.` });
        }
        for (const tc of payload.testCases) {
          const s = tc && tc.stdin !== undefined && tc.stdin !== null ? String(tc.stdin) : '';
          if (Buffer.byteLength(s, 'utf8') > MAX_STDIN_BYTES) {
            return sendJson(res, 400, { error: 'Test case stdin exceeds 256KB limit.' });
          }
        }
      }

      try {
        const result = await enqueue(payload);
        if (result.unsupported) {
          return sendJson(res, 400, { error: result.error });
        }
        return sendJson(res, 200, result);
      } catch (err) {
        return sendJson(res, err.statusCode || 500, { error: err.message || 'Sandbox execution failed.' });
      }
    });
    return;
  }

  return sendJson(res, 404, { error: 'Not found.' });
});

server.keepAliveTimeout = 65000;
server.headersTimeout = 70000;

server.listen(PORT, '0.0.0.0', () => {
  console.log(JSON.stringify({ event: 'sandbox_started', port: PORT, maxConcurrent: MAX_CONCURRENT }));
});

const shutdown = (sig) => {
  console.log(JSON.stringify({ event: 'sandbox_shutdown', signal: sig }));
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 5000).unref();
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
