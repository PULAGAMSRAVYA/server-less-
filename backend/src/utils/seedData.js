export const INITIAL_FUNCTIONS = [
  {
    id: 'func-001',
    name: 'UserRegistrationHandler',
    runtime: 'nodejs18.x',
    triggerType: 'HTTP',
    timeout: 3000,
    memory: 256,
    envVars: { DB_PORT: '5432', ENV: 'local-dev', SECRET_KEY: 'dev-secret-token' },
    code: `exports.handler = async (event, context) => {\n  console.log("Processing user registration event:", JSON.stringify(event));\n  const body = typeof event.body === 'string' ? JSON.parse(event.body || '{}') : (event.body || {});\n  if (!body.email || !body.username) {\n    throw new Error("Missing required fields: email and username are mandatory.");\n  }\n  const userId = 'usr_' + Math.random().toString(36).substring(2, 9);\n  return {\n    statusCode: 201,\n    headers: { "Content-Type": "application/json" },\n    body: JSON.stringify({\n      message: "User registered successfully",\n      userId,\n      email: body.email,\n      timestamp: new Date().toISOString()\n    })\n  };\n};`
  },
  {
    id: 'func-002',
    name: 'OrderProcessorQueue',
    runtime: 'nodejs18.x',
    triggerType: 'Queue',
    timeout: 5000,
    memory: 512,
    envVars: { QUEUE_NAME: 'orders-fifo.fifo', MAX_RETRIES: '3' },
    code: `exports.handler = async (event, context) => {\n  console.log("Receiving order from queue:", event.messageId);\n  const record = event.Records ? event.Records[0] : event;\n  const orderData = typeof record.body === 'string' ? JSON.parse(record.body) : record.body;\n  if (!orderData || !orderData.orderId || !orderData.amount) {\n    throw new Error("Invalid SQS queue message structure.");\n  }\n  console.log(\`Processing order ID: \${orderData.orderId} for amount: \\\$\${orderData.amount}\`);\n  return {\n    status: "PROCESSED",\n    orderId: orderData.orderId,\n    processedAt: new Date().toISOString(),\n    transactionFee: (orderData.amount * 0.025).toFixed(2)\n  };\n};`
  },
  {
    id: 'func-003',
    name: 'S3ThumbnailGenerator',
    runtime: 'nodejs18.x',
    triggerType: 'Storage',
    timeout: 8000,
    memory: 1024,
    envVars: { TARGET_BUCKET: 'processed-thumbnails-local', RESIZE_WIDTH: '300' },
    code: `exports.handler = async (event, context) => {\n  console.log("S3 Bucket trigger triggered:", event.bucket, event.object);\n  if (!event.bucket || !event.object) {\n    throw new Error("Invalid S3 event record payload.");\n  }\n  return {\n    status: "RESIZED",\n    sourceBucket: event.bucket,\n    sourceKey: event.object,\n    outputBucket: "processed-thumbnails-local",\n    dimensions: "300x300",\n    sizeBytes: 42150\n  };\n};`
  },
  {
    id: 'func-004',
    name: 'ScheduledSystemMaintenance',
    runtime: 'nodejs18.x',
    triggerType: 'Scheduled',
    timeout: 4000,
    memory: 256,
    envVars: { CLEANUP_DAYS: '7', LOG_LEVEL: 'INFO' },
    code: `exports.handler = async (event, context) => {\n  console.log("Executing scheduled cron job:", event.schedule);\n  return {\n    jobStatus: "COMPLETED",\n    cleanedLogs: 1420,\n    reclaimedDiskMB: 540,\n    executionTime: new Date().toISOString()\n  };\n};`
  }
];

export const INITIAL_EVENTS = [
  {
    id: 'evt-001',
    name: 'User Signup HTTP POST',
    type: 'HTTP',
    payload: {
      method: "POST",
      path: "/api/v1/users/register",
      headers: { "content-type": "application/json" },
      body: { username: "alex_dev", email: "alex.developer@capstone.edu", role: "engineer" }
    }
  },
  {
    id: 'evt-002',
    name: 'Order Payment SQS Message',
    type: 'Queue',
    payload: {
      messageId: "msg-9842-a8bc-412e",
      body: { orderId: "ORD-2026-9941", amount: 149.99, currency: "USD" },
      timestamp: new Date().toISOString()
    }
  },
  {
    id: 'evt-003',
    name: 'Raw Image S3 Upload',
    type: 'Storage',
    payload: {
      bucket: "raw-assets-upload-bucket",
      object: "avatars/user-9912-profile-hd.png",
      size: 3418500,
      timestamp: new Date().toISOString()
    }
  },
  {
    id: 'evt-004',
    name: 'Nightly Database Cleanup Cron',
    type: 'Scheduled',
    payload: {
      schedule: "cron(0 2 * * ? *)",
      timestamp: new Date().toISOString()
    }
  }
];

export const INITIAL_SERVICES = [
  { id: 'srv-001', name: 'API Gateway Ingress', type: 'HTTP Gateway', functionId: 'func-001', status: 'Running', dependsOn: [], nextServices: ['srv-002'] },
  { id: 'srv-002', name: 'Order Event Dispatcher', type: 'SQS Queue', functionId: 'func-002', status: 'Running', dependsOn: ['srv-001'], nextServices: ['srv-003'] },
  { id: 'srv-003', name: 'Storage Asset Sync', type: 'S3 Event Processor', functionId: 'func-003', status: 'Running', dependsOn: ['srv-002'], nextServices: [] }
];

export const INITIAL_EXECUTIONS = [
  {
    id: 'exec-101',
    functionName: 'UserRegistrationHandler',
    eventType: 'HTTP',
    status: 'SUCCESS',
    duration: 114,
    retryCount: 0,
    startTime: new Date(Date.now() - 3600000).toISOString(),
    endTime: new Date(Date.now() - 3599886).toISOString(),
    payload: INITIAL_EVENTS[0].payload,
    output: { statusCode: 201, body: '{"message":"User registered successfully","userId":"usr_k82m9q"}' },
    logs: [
      "[INFO] Initializing sandbox worker...",
      "[INFO] Event loaded successfully.",
      "[LOG] Processing user registration event: alex.developer@capstone.edu",
      "[SUCCESS] Execution completed in 114ms with code 201."
    ]
  },
  {
    id: 'exec-102',
    functionName: 'OrderProcessorQueue',
    eventType: 'Queue',
    status: 'SUCCESS',
    duration: 245,
    retryCount: 1,
    startTime: new Date(Date.now() - 2400000).toISOString(),
    endTime: new Date(Date.now() - 2399755).toISOString(),
    payload: INITIAL_EVENTS[1].payload,
    output: { status: 'PROCESSED', orderId: 'ORD-2026-9941', transactionFee: '3.75' },
    logs: [
      "[WARN] Attempt 1 failed due to temporary DB connection lock. Initiating Retry 1/3...",
      "[INFO] Retry 1 dispatched after 300ms backoff delay.",
      "[LOG] Receving order from queue: msg-9842-a8bc-412e",
      "[SUCCESS] Order processed cleanly."
    ]
  }
];
