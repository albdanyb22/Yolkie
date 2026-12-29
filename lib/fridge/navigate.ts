type Method = "push" | "replace" | "back";
export type NavOptions = { notification?: boolean };
type Run = (href: string, method: Method, options: NavOptions) => void;

let run: Run | null = null;
const waiting: Array<[string, Method, NavOptions]> = [];

export function bindNavigate(next: Run) {
  run = next;
  waiting.splice(0).forEach(([href, method, options]) => next(href, method, options));
}

function send(href: string, method: Method, options: NavOptions = {}) {
  if (run) run(href, method, options);
  else waiting.push([href, method, options]);
}

/** Pushes a route. Pass `notification` when a toast or alert opens a section, so it crossfades instead of sliding. */
export function go(href: string, options?: NavOptions) {
  send(href, "push", options);
}

export function goReplace(href: string) {
  send(href, "replace");
}

export function goBack() {
  send("", "back");
}
