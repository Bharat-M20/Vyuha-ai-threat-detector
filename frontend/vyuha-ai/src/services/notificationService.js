let listeners = [];

export function subscribe(callback) {
  listeners.push(callback);

  return () => {
    listeners = listeners.filter(
      (l) => l !== callback
    );
  };
}

export function notify(notification) {
  listeners.forEach((listener) =>
    listener(notification)
  );
}