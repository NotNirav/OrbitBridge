export interface CodeTestCaseResult {
  index: number;
  hidden: boolean;
  passed: boolean;
  expected: string;
  actual: string;
  error?: string;
}

export interface CodeRunnerExecutionResult {
  passedCount: number;
  totalCount: number;
  timedOut: boolean;
  runtimeMs: number;
  results: CodeTestCaseResult[];
}

/**
 * Runs untrusted user JS in an isolated browser Web Worker with a strict timeout guard
 * so infinite loops never freeze the UI thread.
 */
export function runCodeInSandboxWorker(
  code: string,
  testCases: Array<{ input: string; expected: string; hidden?: boolean }>,
  timeoutMs: number = 2500
): Promise<CodeRunnerExecutionResult> {
  const start = performance.now();

  if (typeof window === "undefined" || typeof Worker === "undefined") {
    return Promise.resolve({
      passedCount: 0,
      totalCount: testCases.length,
      timedOut: false,
      runtimeMs: 0,
      results: testCases.map((tc, index) => ({
        index,
        hidden: Boolean(tc.hidden),
        passed: false,
        expected: tc.expected,
        actual: "Web Worker unavailable in SSR",
      })),
    });
  }

  return new Promise((resolve) => {
    const workerSource = `
      self.onmessage = function(e) {
        const { code, testCases } = e.data;
        const results = [];
        let solveFn = null;
        try {
          const factory = new Function(code + "\\n; return typeof solve === 'function' ? solve : null;");
          solveFn = factory();
        } catch (err) {
          self.postMessage({ compileError: String(err) });
          return;
        }
        if (typeof solveFn !== 'function') {
          self.postMessage({ compileError: "Please define function solve(input) { ... }" });
          return;
        }
        for (let i = 0; i < testCases.length; i++) {
          const tc = testCases[i];
          try {
            const parsedInput = JSON.parse(tc.input);
            const out = solveFn(parsedInput);
            const actualStr = JSON.stringify(out);
            results.push({
              index: i,
              hidden: Boolean(tc.hidden),
              passed: actualStr === tc.expected,
              expected: tc.expected,
              actual: actualStr ?? "undefined",
            });
          } catch (err) {
            results.push({
              index: i,
              hidden: Boolean(tc.hidden),
              passed: false,
              expected: tc.expected,
              actual: "Runtime Error",
              error: String(err),
            });
          }
        }
        self.postMessage({ results });
      };
    `;

    const blob = new Blob([workerSource], { type: "application/javascript" });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);

    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      resolve({
        passedCount: 0,
        totalCount: testCases.length,
        timedOut: true,
        runtimeMs: Math.round(performance.now() - start),
        results: testCases.map((tc, index) => ({
          index,
          hidden: Boolean(tc.hidden),
          passed: false,
          expected: tc.expected,
          actual: `Timed out after ${timeoutMs}ms (infinite loop guard)`,
        })),
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);

      if (event.data.compileError) {
        resolve({
          passedCount: 0,
          totalCount: testCases.length,
          timedOut: false,
          runtimeMs: Math.round(performance.now() - start),
          results: testCases.map((tc, index) => ({
            index,
            hidden: Boolean(tc.hidden),
            passed: false,
            expected: tc.expected,
            actual: "Compile Error",
            error: event.data.compileError,
          })),
        });
        return;
      }

      const results = event.data.results as CodeTestCaseResult[];
      const passedCount = results.filter((r) => r.passed).length;
      resolve({
        passedCount,
        totalCount: results.length,
        timedOut: false,
        runtimeMs: Math.round(performance.now() - start),
        results,
      });
    };

    worker.onerror = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      resolve({
        passedCount: 0,
        totalCount: testCases.length,
        timedOut: false,
        runtimeMs: Math.round(performance.now() - start),
        results: testCases.map((tc, index) => ({
          index,
          hidden: Boolean(tc.hidden),
          passed: false,
          expected: tc.expected,
          actual: "Worker Error",
          error: err.message,
        })),
      });
    };

    worker.postMessage({ code, testCases });
  });
}
