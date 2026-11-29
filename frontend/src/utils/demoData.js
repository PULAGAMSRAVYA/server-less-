export const SAMPLE_FUNCTIONS = [
  {
    id: 'func-001',
    name: 'UserRegistrationHandler',
    runtime: 'nodejs18.x',
    triggerType: 'HTTP',
    timeout: 3000,
    memory: 256,
    envVars: { DB_PORT: '5432', ENV: 'local-dev', SECRET_KEY: 'dev-secret-token' },
    code: `exports.handler = async (event, context) => {
  console.log("Processing user registration event:", JSON.stringify(event));
  
  const body = typeof event.body === 'string' ? JSON.parse(event.body || '{}') : (event.body || {});
  
  if (!body.email || !body.username) {
    throw new Error("Missing required fields: email and username are mandatory.");
  }
  
  const userId = 'usr_' + Math.random().toString(36).substring(2, 9);
  
  return {
    statusCode: 201,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "User registered successfully",
      userId,
      email: body.email,
      timestamp: new Date().toISOString()
    })
  };
};`
  },
  {
    id: 'func-002',
    name: 'OrderProcessorQueue',
    runtime: 'nodejs18.x',
    triggerType: 'Queue',
    timeout: 5000,
    memory: 512,
    envVars: { QUEUE_NAME: 'orders-fifo.fifo', MAX_RETRIES: '3' },
    code: `exports.handler = async (event, context) => {
  console.log("Receiving order from queue:", event.messageId);
  
  const record = event.Records ? event.Records[0] : event;
  const orderData = typeof record.body === 'string' ? JSON.parse(record.body) : record.body;
  
  if (!orderData || !orderData.orderId || !orderData.amount) {
    throw new Error("Invalid SQS queue message structure.");
  }
  
  console.log(\`Processing order ID: \${orderData.orderId} for amount: \$\${orderData.amount}\`);
  
  // Simulate heavy database transaction
  const start = Date.now();
  while (Date.now() - start < 120) {}
  
  return {
    status: "PROCESSED",
    orderId: orderData.orderId,
    processedAt: new Date().toISOString(),
    transactionFee: (orderData.amount * 0.025).toFixed(2)
  };
};`
  },
  {
    id: 'func-003',
    name: 'S3ThumbnailGenerator',
    runtime: 'nodejs18.x',
    triggerType: 'Storage',
    timeout: 8000,
    memory: 1024,
    envVars: { TARGET_BUCKET: 'processed-thumbnails-local', RESIZE_WIDTH: '300' },
    code: `exports.handler = async (event, context) => {
  console.log("S3 Bucket trigger triggered:", event.bucket, event.object);
  
  if (!event.bucket || !event.object) {
    throw new Error("Invalid S3 event record payload.");
  }
  
  if (event.object.endsWith('.exe')) {
    throw new Error("Unsupported file extension: Security policy error.");
  }
  
  return {
    status: "RESIZED",
    sourceBucket: event.bucket,
    sourceKey: event.object,
    outputBucket: "processed-thumbnails-local",
    dimensions: "300x300",
    sizeBytes: 42150
  };
};`
  },
  {
    id: 'func-004',
    name: 'ScheduledSystemMaintenance',
    runtime: 'nodejs18.x',
    triggerType: 'Scheduled',
    timeout: 4000,
    memory: 256,
    envVars: { CLEANUP_DAYS: '7', LOG_LEVEL: 'INFO' },
    code: `exports.handler = async (event, context) => {
  console.log("Executing scheduled cron job:", event.schedule);
  console.log("Timestamp:", event.timestamp);
  
  return {
    jobStatus: "COMPLETED",
    cleanedLogs: 1420,
    reclaimedDiskMB: 540,
    executionTime: new Date().toISOString()
  };
};`
  }
];

export const SAMPLE_EVENTS = [
  {
    id: 'evt-001',
    name: 'User Signup HTTP POST',
    type: 'HTTP',
    payload: {
      method: "POST",
      path: "/api/v1/users/register",
      headers: {
        "content-type": "application/json",
        "user-agent": "Mozilla/5.0 LocalDevSimulator/1.0"
      },
      queryParams: { source: "mobile_app" },
      body: {
        username: "alex_dev",
        email: "alex.developer@capstone.edu",
        role: "engineer",
        department: "Computer Science"
      }
    }
  },
  {
    id: 'evt-002',
    name: 'Order Payment SQS Message',
    type: 'Queue',
    payload: {
      messageId: "msg-9842-a8bc-412e",
      receiptHandle: "rcpt-handle-88420-sample",
      attributes: {
        ApproximateReceiveCount: "1",
        SentTimestamp: "1727079361000"
      },
      body: {
        orderId: "ORD-2026-9941",
        customerId: "cust_7721",
        amount: 149.99,
        currency: "USD",
        items: [
          { sku: "SKU-PROD-1", qty: 2, price: 49.99 },
          { sku: "SKU-PROD-4", qty: 1, price: 50.00 }
        ]
      },
      timestamp: new Date().toISOString()
    }
  },
  {
    id: 'evt-003',
    name: 'Raw Image S3 Upload',
    type: 'Storage',
    payload: {
      eventVersion: "2.1",
      eventSource: "aws:s3",
      eventType: "ObjectCreated:Put",
      bucket: "raw-assets-upload-bucket",
      object: "avatars/user-9912-profile-hd.png",
      size: 3418500,
      etag: "d41d8cd98f00b204e9800998ecf8427e",
      timestamp: new Date().toISOString()
    }
  },
  {
    id: 'evt-004',
    name: 'Nightly Database Cleanup Cron',
    type: 'Scheduled',
    payload: {
      schedule: "cron(0 2 * * ? *)",
      detailType: "Scheduled Event",
      source: "aws.events",
      time: new Date().toISOString(),
      resources: ["arn:aws:events:us-east-1:123456789012:rule/nightly-cleanup"],
      timestamp: new Date().toISOString()
    }
  }
];

export const SAMPLE_SERVICES = [
  {
    id: 'srv-001',
    name: 'API Gateway Ingress',
    type: 'HTTP Gateway',
    functionId: 'func-001',
    status: 'Running',
    dependsOn: [],
    nextServices: ['srv-002']
  },
  {
    id: 'srv-002',
    name: 'Order Event Dispatcher',
    type: 'SQS Queue',
    functionId: 'func-002',
    status: 'Running',
    dependsOn: ['srv-001'],
    nextServices: ['srv-003']
  },
  {
    id: 'srv-003',
    name: 'Storage Asset Sync',
    type: 'S3 Event Processor',
    functionId: 'func-003',
    status: 'Running',
    dependsOn: ['srv-002'],
    nextServices: []
  }
];

export const SAMPLE_EXECUTIONS = [
  {
    id: 'exec-101',
    functionName: 'UserRegistrationHandler',
    eventType: 'HTTP',
    status: 'SUCCESS',
    duration: 114,
    retryCount: 0,
    startTime: new Date(Date.now() - 3600000).toISOString(),
    endTime: new Date(Date.now() - 3599886).toISOString(),
    payload: SAMPLE_EVENTS[0].payload,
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
    payload: SAMPLE_EVENTS[1].payload,
    output: { status: 'PROCESSED', orderId: 'ORD-2026-9941', transactionFee: '3.75' },
    logs: [
      "[WARN] Attempt 1 failed due to temporary DB connection lock. Initiating Retry 1/3...",
      "[INFO] Retry 1 dispatched after 300ms backoff delay.",
      "[LOG] Receving order from queue: msg-9842-a8bc-412e",
      "[LOG] Processing order ID: ORD-2026-9941 for amount: $149.99",
      "[SUCCESS] Order processed cleanly."
    ]
  },
  {
    id: 'exec-103',
    functionName: 'S3ThumbnailGenerator',
    eventType: 'Storage',
    status: 'FAILED',
    duration: 480,
    retryCount: 2,
    startTime: new Date(Date.now() - 1200000).toISOString(),
    endTime: new Date(Date.now() - 1199520).toISOString(),
    payload: SAMPLE_EVENTS[2].payload,
    output: null,
    error: 'Unsupported file extension: Security policy error.',
    logs: [
      "[INFO] S3 Trigger received for object: avatars/user-9912-profile-hd.png",
      "[ERROR] Runtime exception thrown inside user function:",
      "Error: Unsupported file extension: Security policy error.",
      "    at exports.handler (user-code.js:10:11)",
      "[FATAL] Max retry count reached (2/2). Execution marked FAILED."
    ]
  },
  {
    id: 'exec-104',
    functionName: 'ScheduledSystemMaintenance',
    eventType: 'Scheduled',
    status: 'SUCCESS',
    duration: 182,
    retryCount: 0,
    startTime: new Date(Date.now() - 600000).toISOString(),
    endTime: new Date(Date.now() - 599818).toISOString(),
    payload: SAMPLE_EVENTS[3].payload,
    output: { jobStatus: 'COMPLETED', cleanedLogs: 1420, reclaimedDiskMB: 540 },
    logs: [
      "[INFO] Scheduled timer event triggered at 02:00:00 UTC",
      "[LOG] Executing scheduled cron job: cron(0 2 * * ? *)",
      "[SUCCESS] Vacuum completed."
    ]
  }
];

export const INITIAL_METRICS = {
  totalExecutions: 120,
  successfulExecutions: 98,
  failedExecutions: 22,
  avgExecutionTimeMs: 245,
  activeServices: 5,
  eventsByType: {
    HTTP: 48,
    Queue: 34,
    Storage: 22,
    Scheduled: 16
  },
  retryDistribution: {
    zeroRetries: 94,
    oneRetry: 18,
    twoPlusRetries: 8
  },
  timeSeriesData: [
    { time: '10:00', total: 12, success: 11, failed: 1, duration: 210 },
    { time: '11:00', total: 18, success: 15, failed: 3, duration: 280 },
    { time: '12:00', total: 25, success: 22, failed: 3, duration: 195 },
    { time: '13:00', total: 30, success: 24, failed: 6, duration: 310 },
    { time: '14:00', total: 20, success: 17, failed: 3, duration: 230 },
    { time: '15:00', total: 15, success: 9, failed: 6, duration: 245 }
  ]
};
