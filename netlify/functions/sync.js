// Netlify Serverless Function for LifePulse Cloud Sync (Single POST-based endpoint to avoid 405 errors)

const CLOUD_BACKEND = 'https://api.restful-api.dev/objects';

export const handler = async (event) => {
  // CORS Headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  try {
    let body = {};
    if (event.body) {
      try {
        body = JSON.parse(event.body);
      } catch {
        body = {};
      }
    }

    const action = body.action || (event.httpMethod === 'GET' ? 'pull' : 'create');
    const syncKey = body.syncKey || event.queryStringParameters?.key;

    // 1. ACTION: CREATE
    if (action === 'create') {
      const res = await fetch(CLOUD_BACKEND, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'LifePulse_Room',
          data: {
            app: 'LifePulse',
            content: typeof body.data === 'string' ? body.data : JSON.stringify(body.data || {})
          }
        })
      });

      const json = await res.json();
      if (!res.ok) {
        return {
          statusCode: res.status,
          headers,
          body: JSON.stringify({ error: json.error || 'Lỗi tạo phòng đồng bộ' })
        };
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true, syncKey: json.id })
      };
    }

    // 2. ACTION: PUSH (UPDATE)
    if (action === 'push') {
      if (!syncKey) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Thiếu mã syncKey' })
        };
      }

      const res = await fetch(`${CLOUD_BACKEND}/${encodeURIComponent(syncKey)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'LifePulse_Room',
          data: {
            app: 'LifePulse',
            content: typeof body.data === 'string' ? body.data : JSON.stringify(body.data || {})
          }
        })
      });

      if (!res.ok) {
        return {
          statusCode: res.status,
          headers,
          body: JSON.stringify({ error: 'Lỗi cập nhật dữ liệu' })
        };
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true })
      };
    }

    // 3. ACTION: PULL (READ)
    if (action === 'pull') {
      if (!syncKey) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Thiếu mã syncKey' })
        };
      }

      const res = await fetch(`${CLOUD_BACKEND}/${encodeURIComponent(syncKey)}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });

      if (!res.ok) {
        return {
          statusCode: res.status,
          headers,
          body: JSON.stringify({ error: 'Không tìm thấy phòng đồng bộ' })
        };
      }

      const json = await res.json();
      let content = null;
      if (json.data && json.data.content) {
        try {
          content = JSON.parse(json.data.content);
        } catch {
          content = json.data.content;
        }
      } else {
        content = json.data;
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true, data: content })
      };
    }

    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: 'Action không hợp lệ' })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message || 'Lỗi nội bộ máy chủ' })
    };
  }
};
