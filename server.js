const express = require('express');
const cors = require('cors');
const twilio = require('twilio');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Twilio client initialization
const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// API Routes

// Get all Studio Flows
app.get('/api/flows', async (req, res) => {
  try {
    const flows = await client.studio.v2.flows.list();
    res.json({
      success: true,
      data: flows.map(flow => ({
        sid: flow.sid,
        friendlyName: flow.friendlyName,
        status: flow.status,
        definition: flow.definition,
        dateCreated: flow.dateCreated,
        dateUpdated: flow.dateUpdated
      }))
    });
  } catch (error) {
    console.error('Error fetching flows:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get executions for a specific flow
app.get('/api/flows/:flowSid/executions', async (req, res) => {
  try {
    const { flowSid } = req.params;
    const { limit = 50, pageSize = 20 } = req.query;
    
    const executions = await client.studio.v2.flows(flowSid)
      .executions
      .list({ limit: parseInt(limit), pageSize: parseInt(pageSize) });
    
    res.json({
      success: true,
      data: executions.map(execution => ({
        sid: execution.sid,
        status: execution.status,
        dateCreated: execution.dateCreated,
        dateUpdated: execution.dateUpdated,
        parameters: execution.parameters,
        context: execution.context
      }))
    });
  } catch (error) {
    console.error('Error fetching executions:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get execution details
app.get('/api/executions/:executionSid', async (req, res) => {
  try {
    const { executionSid } = req.params;
    const { flowSid } = req.query; // フローSIDをクエリパラメータから取得
    
    if (!flowSid) {
      return res.status(400).json({
        success: false,
        error: 'flowSid query parameter is required'
      });
    }
    
    const execution = await client.studio.v2.flows(flowSid)
      .executions(executionSid)
      .fetch();
    
    res.json({
      success: true,
      data: {
        sid: execution.sid,
        status: execution.status,
        dateCreated: execution.dateCreated,
        dateUpdated: execution.dateUpdated,
        parameters: execution.parameters,
        context: execution.context
      }
    });
  } catch (error) {
    console.error('Error fetching execution:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get all Functions (Classic)
app.get('/api/functions', async (req, res) => {
  try {
    const logs = [];
    const addLog = (message) => {
      const timestamp = new Date().toISOString();
      logs.push(`[${timestamp}] ${message}`);
      console.log(message); // サーバーサイドでも表示
    };
    
    addLog('Fetching Classic Functions...');
    
    let allFunctions = [];
    
    try {
      // In Twilio SDK v4, Classic Functions are accessed via serverless.v1.functions
      addLog('Trying to get Classic Functions via v4 API...');
      
      // First, let's check what's available in the client object
      addLog(`Available client properties: ${Object.keys(client).join(', ')}`);
      addLog(`Serverless v1 available: ${!!client.serverless?.v1}`);
      
      if (client.serverless?.v1?.functions) {
        const functions = await client.serverless.v1.functions.list();
        addLog(`Found Classic Functions via v4 API: ${functions.length}`);
        
        allFunctions = functions.map(func => ({
          ...func,
          serviceSid: 'classic',
          serviceName: 'Function (Classic)'
        }));
      } else {
        addLog('Serverless v1 functions not available, trying alternative paths...');
        
        // Get all available services dynamically instead of hardcoding specific SIDs
        try {
          addLog('Getting all available services...');
          const services = await client.serverless.v1.services.list();
          addLog(`Found ${services.length} total services`);
          
          for (const service of services) {
            try {
              addLog(`Processing service: ${service.friendlyName} (${service.sid})`);
              
              if (client.serverless?.v1?.services) {
                const functions = await client.serverless.v1
                  .services(service.sid)
                  .functions
                  .list();
                
                addLog(`Found ${functions.length} functions in service ${service.friendlyName}`);
                
                allFunctions.push(...functions.map(func => ({
                  ...func,
                  serviceSid: service.sid,
                  serviceName: service.friendlyName
                })));
              }
            } catch (serviceError) {
              addLog(`Warning: Error fetching functions for service ${service.sid}: ${serviceError.message}`);
            }
          }
        } catch (servicesError) {
          addLog(`Warning: Error getting all services: ${servicesError.message}`);
          
          // Fallback: Try to get functions from known services as backup
          addLog('Falling back to known services...');
          const knownServices = [
            { sid: 'ZSbfdf08c203b866489914eb2971ff1972', name: 'test' },
            { sid: 'ZS4ca54986994e758cd417c70589531013', name: 'ueki' }
          ];
          
          for (const knownService of knownServices) {
            try {
              addLog(`Trying known service: ${knownService.name} (${knownService.sid})`);
              
              if (client.serverless?.v1?.services) {
                const functions = await client.serverless.v1
                  .services(knownService.sid)
                  .functions
                  .list();
                
                addLog(`Found ${functions.length} functions in known service ${knownService.name}`);
                
                allFunctions.push(...functions.map(func => ({
                  ...func,
                  serviceSid: knownService.sid,
                  serviceName: knownService.name
                })));
              }
            } catch (knownServiceError) {
              addLog(`Warning: Error fetching functions for known service ${knownService.sid}: ${knownServiceError.message}`);
            }
          }
        }
      }
    } catch (error) {
      addLog(`Warning: Error with v4 API approach: ${error.message}`);
      
      // Fallback: Try to get functions from account level
      try {
        addLog('Trying account level functions...');
        const account = await client.api.accounts(process.env.TWILIO_ACCOUNT_SID).fetch();
        addLog(`Account info: ${account.friendlyName}`);
        
        // Try to get functions from account
        if (client.api?.accounts && client.api.accounts(process.env.TWILIO_ACCOUNT_SID)?.functions) {
          const functions = await client.api.accounts(process.env.TWILIO_ACCOUNT_SID).functions.list();
          addLog(`Found functions via account API: ${functions.length}`);
          
          allFunctions = functions.map(func => ({
            ...func,
            serviceSid: 'classic',
            serviceName: 'Function (Classic)'
          }));
        }
      } catch (accountError) {
        addLog(`Warning: Error with account level approach: ${accountError.message}`);
      }
    }
    
    addLog(`Total Classic Functions found: ${allFunctions.length}`);
    
    // Extract only the necessary properties to avoid circular reference issues
    const safeFunctions = allFunctions.map(func => ({
      sid: func.sid,
      friendlyName: func.friendlyName || func.name || 'Unnamed Function',
      serviceSid: func.serviceSid,
      serviceName: func.serviceName,
      dateCreated: func.dateCreated,
      dateUpdated: func.dateUpdated
    }));
    
    res.json({
      success: true,
      data: safeFunctions,
      logs: logs // ログをフロントエンドに送信
    });
  } catch (error) {
    const errorLog = `Error fetching Classic Functions: ${error.message}`;
    console.error(errorLog);
    res.status(500).json({
      success: false,
      error: error.message,
      logs: [errorLog]
    });
  }
});

// Get Function logs (Classic)
app.get('/api/functions/:functionSid/logs', async (req, res) => {
  try {
    const { functionSid } = req.params;
    const { limit = 100 } = req.query;
    
    const logs = [];
    const addLog = (message) => {
      const timestamp = new Date().toISOString();
      logs.push(`[${timestamp}] ${message}`);
      console.log(message); // サーバーサイドでも表示
    };
    
    addLog(`Fetching logs for Classic Function: ${functionSid}`);
    
    // For Classic Functions, we need to get logs differently
    // Classic Functions don't have the same log structure as Serverless Functions
    try {
      // Try to find the function in known services
      let functionDetails = null;
      let serviceSid = null;
      
      // First try to find the function in all available services
      try {
        addLog('Searching for function in all available services...');
        const services = await client.serverless.v1.services.list();
        addLog(`Found ${services.length} total services to search`);
        
        for (const service of services) {
          try {
            if (client.serverless?.v1?.services) {
              functionDetails = await client.serverless.v1
                .services(service.sid)
                .functions(functionSid)
                .fetch();
              serviceSid = service.sid;
              addLog(`Found function in service: ${service.friendlyName} (${service.sid})`);
              break;
            }
          } catch (error) {
            addLog(`Function not found in service ${service.friendlyName}, trying next...`);
          }
        }
      } catch (servicesError) {
        addLog(`Warning: Error getting all services, falling back to known services: ${servicesError.message}`);
        
        // Fallback: Try to find the function in known services
        const knownServices = [
          { sid: 'ZSbfdf08c203b866489914eb2971ff1972', name: 'test' },
          { sid: 'ZS4ca54986994e758cd417c70589531013', name: 'ueki' }
        ];
        
        for (const knownService of knownServices) {
          try {
            if (client.serverless?.v1?.services) {
              functionDetails = await client.serverless.v1
                .services(knownService.sid)
                .functions(functionSid)
                .fetch();
              serviceSid = knownService.sid;
              addLog(`Found function in known service: ${knownService.name}`);
              break;
            }
          } catch (error) {
            addLog(`Function not found in ${knownService.name} service, trying next...`);
          }
        }
      }
      
      if (!functionDetails) {
        throw new Error('Function not found in any service');
      }
      
      addLog('Function details retrieved successfully');
      
      // Classic Functions don't have built-in logging like Serverless Functions
      // We'll return function details instead
      res.json({
        success: true,
        data: [{
          sid: functionSid,
          level: 'info',
          message: 'Classic Functions do not have built-in logging. Function details are shown instead.',
          dateCreated: functionDetails.dateCreated,
          versionSid: 'classic',
          version: '1.0'
        }],
        functionDetails: {
          sid: functionDetails.sid,
          friendlyName: functionDetails.friendlyName,
          dateCreated: functionDetails.dateCreated,
          dateUpdated: functionDetails.dateUpdated,
          serviceSid: serviceSid
        },
        logs: logs // ログをフロントエンドに送信
      });
    } catch (error) {
      const errorLog = `Error fetching Classic Function details: ${error.message}`;
      addLog(errorLog);
      res.status(500).json({
        success: false,
        error: error.message,
        logs: logs
      });
    }
  } catch (error) {
    const errorLog = `Error fetching Function logs: ${error.message}`;
    console.error(errorLog);
    res.status(500).json({
      success: false,
      error: error.message,
      logs: [errorLog]
    });
  }
});

// Get Function execution logs (recent executions)
app.get('/api/functions/:functionSid/executions', async (req, res) => {
  try {
    const { functionSid } = req.params;
    const { serviceSid } = req.query;
    const { limit = 50 } = req.query;
    
    if (!serviceSid) {
      return res.status(400).json({
        success: false,
        error: 'serviceSid query parameter is required'
      });
    }
    
    const executions = await client.serverless.v1
      .services(serviceSid)
      .functions(functionSid)
      .functionVersions
      .list()
      .then(async (versions) => {
        const allExecutions = [];
        for (const version of versions) {
          try {
            const versionExecutions = await client.serverless.v1
              .services(serviceSid)
              .functions(functionSid)
              .functionVersions(version.sid)
              .logs
              .list({ limit: parseInt(limit) });
            
            allExecutions.push(...versionExecutions
              .filter(log => log.level === 'error' || log.level === 'info')
              .map(log => ({
                sid: log.sid,
                level: log.level,
                message: log.message,
                dateCreated: log.dateCreated,
                versionSid: version.sid,
                version: version.version
              })));
          } catch (error) {
            console.warn(`Error fetching executions for version ${version.sid}:`, error);
          }
        }
        return allExecutions;
      });
    
    res.json({
      success: true,
      data: executions
    });
  } catch (error) {
    console.error('Error fetching function executions:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Twilio Flow History API is running',
    timestamp: new Date().toISOString()
  });
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API available at http://localhost:${PORT}/api`);
});
