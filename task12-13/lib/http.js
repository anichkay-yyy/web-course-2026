export function handle(action, status = 200) {
  return async (request, context) => {
    try {
      const result = await action(request, context);
      return Response.json(result, { status });
    } catch (error) {
      const status = error.status || (error instanceof SyntaxError ? 400 : 500);
      if (status === 500) console.error(error);
      return Response.json(
        { error: status === 500 ? "Ошибка сервера" : error.message },
        { status },
      );
    }
  };
}
