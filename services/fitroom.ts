const FITROOM_TRYON_URL =
  'https://jubba-backend-production.up.railway.app/api/fitroom/tryon';

export type TryOnResult = {
  success: boolean;
  resultUrl: string;
};

function readResultUrl(data: Record<string, unknown>): string | undefined {
  const direct = data.resultUrl;
  if (typeof direct === 'string' && direct.length > 0) return direct;
  const snake = data.result_url;
  if (typeof snake === 'string' && snake.length > 0) return snake;
  return undefined;
}

export async function tryOnClothing(
  productId: string,
  modelImageUri: string,
  hdMode = false
): Promise<TryOnResult> {
  const formData = new FormData();
  formData.append('model_image', {
    uri: modelImageUri,
    type: 'image/jpeg',
    name: 'model.jpg',
  } as any);
  formData.append('productId', productId);
  formData.append('hdMode', String(hdMode));

  let res: Response;
  try {
    res = await fetch(FITROOM_TRYON_URL, {
      method: 'POST',
      body: formData,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Сеть недоступна';
    throw new Error(`Не удалось связаться с сервером: ${msg}`);
  }

  const text = await res.text();
  let parsed: unknown;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    if (!res.ok) {
      throw new Error(text.trim() || `Ошибка сервера (${res.status})`);
    }
    throw new Error('Некорректный ответ сервера');
  }

  const obj =
    parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;

  if (!res.ok) {
    const message =
      obj && typeof obj.message === 'string'
        ? obj.message
        : obj && typeof obj.error === 'string'
          ? obj.error
          : text.trim() || `Запрос не выполнен (${res.status})`;
    throw new Error(message);
  }

  if (!obj) {
    throw new Error('Пустой ответ сервера');
  }

  const resultUrl = readResultUrl(obj);
  if (!resultUrl) {
    throw new Error('Ответ не содержит ссылку на результат');
  }

  return {
    success: Boolean(obj.success),
    resultUrl,
  };
}
