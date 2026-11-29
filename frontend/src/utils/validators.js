/**
 * JSON validation and formatting utility
 */
export function validateJson(jsonString) {
  if (!jsonString || typeof jsonString !== 'string' || !jsonString.trim()) {
    return {
      isValid: false,
      error: 'Input data is empty. Please enter a JSON payload.',
      formatted: null,
      parsed: null
    };
  }

  try {
    const parsed = JSON.parse(jsonString);
    const formatted = JSON.stringify(parsed, null, 2);
    return {
      isValid: true,
      error: null,
      formatted,
      parsed
    };
  } catch (err) {
    return {
      isValid: false,
      error: `Invalid JSON syntax: ${err.message}`,
      formatted: null,
      parsed: null
    };
  }
}

/**
 * Validate required fields in event schema
 */
export function checkRequiredFields(payload, eventType) {
  const errors = [];
  
  if (!payload || typeof payload !== 'object') {
    return ['Payload must be a non-null JSON object.'];
  }

  switch (eventType) {
    case 'HTTP':
      if (!payload.method) errors.push('Missing HTTP "method" parameter (e.g., GET, POST, PUT, DELETE).');
      if (!payload.path) errors.push('Missing HTTP "path" parameter (e.g., /users or /api/data).');
      break;
    case 'Queue':
      if (!payload.messageId) errors.push('Missing Queue "messageId" parameter.');
      if (payload.body === undefined) errors.push('Missing Queue "body" message payload.');
      break;
    case 'Storage':
      if (!payload.bucket) errors.push('Missing Storage "bucket" name parameter.');
      if (!payload.object) errors.push('Missing Storage "object" key parameter.');
      break;
    case 'Scheduled':
      if (!payload.schedule) errors.push('Missing Scheduled "schedule" expression (e.g., cron(...) or rate(...)).');
      break;
    default:
      break;
  }

  return errors;
}

/**
 * Clean unnecessary nulls or empty keys from JSON payload
 */
export function cleanJsonPayload(payload) {
  if (typeof payload !== 'object' || payload === null) return payload;
  
  if (Array.isArray(payload)) {
    return payload
      .map(cleanJsonPayload)
      .filter(item => item !== null && item !== undefined);
  }

  const cleaned = {};
  for (const [key, value] of Object.entries(payload)) {
    if (value !== null && value !== undefined && value !== '') {
      if (typeof value === 'object') {
        const cleanedSub = cleanJsonPayload(value);
        if (Object.keys(cleanedSub).length > 0 || Array.isArray(cleanedSub)) {
          cleaned[key] = cleanedSub;
        }
      } else {
        cleaned[key] = value;
      }
    }
  }
  return cleaned;
}
