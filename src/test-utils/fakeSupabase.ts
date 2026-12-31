/**
 * Records every PostgREST-style call and answers with queued results, so services can be tested
 * without a network. Queue one result per awaited request, in call order.
 */
export interface FakeResult {
  data?: unknown;
  error?: unknown;
}

export interface FakeCall {
  target: string;
  steps: [method: string, ...args: unknown[]][];
}

export function createFakeSupabase() {
  const calls: FakeCall[] = [];
  const results: FakeResult[] = [];
  const next = () => ({ data: null, error: null, ...results.shift() });

  const builder = (target: string, first?: FakeCall['steps'][number]) => {
    const call: FakeCall = { target, steps: first ? [first] : [] };
    calls.push(call);
    const proxy: object = new Proxy(
      {},
      {
        get(_object, method: string) {
          if (method === 'then') {
            const answer = Promise.resolve(next());
            return answer.then.bind(answer);
          }
          return (...args: unknown[]) => {
            call.steps.push([method, ...args]);
            return proxy;
          };
        },
      }
    );
    return proxy;
  };

  const single = (target: string, method: string) =>
    function record(...args: unknown[]) {
      calls.push({ target, steps: [[method, ...args]] });
      return Promise.resolve(next());
    };

  return {
    calls,
    queue: (...items: FakeResult[]) => results.push(...items),
    reset: () => {
      calls.length = 0;
      results.length = 0;
    },
    client: {
      from: (table: string) => builder(table),
      rpc: (name: string, args: unknown) => builder(`rpc:${name}`, ['args', args]),
      functions: { invoke: single('functions', 'invoke') },
      storage: {
        from: (bucket: string) => ({
          upload: single(`storage:${bucket}`, 'upload'),
          remove: single(`storage:${bucket}`, 'remove'),
          createSignedUrl: single(`storage:${bucket}`, 'createSignedUrl'),
        }),
      },
      auth: { signOut: single('auth', 'signOut') },
    },
  };
}

/** The arguments of the first `method` step of a call. */
export function argsOf(call: FakeCall | undefined, method: string): unknown[] | undefined {
  return call?.steps.find(([name]) => name === method)?.slice(1);
}
