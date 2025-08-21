// blockchain-api-fixed.js - 修复后的API服务器
const express = require('express');
const cors = require('cors');
const { SimpleBlockchain } = require('./simple-blockchain');

// 创建Express应用
const app = express();
const port = 3002;

// 创建区块链实例
const blockchain = new SimpleBlockchain();

// 中间件设置
app.use(cors({
  origin: ['http://localhost:3001', 'http://127.0.0.1:3001'],
  credentials: true
}));

app.use(express.json());

// 请求日志中间件
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// 初始化区块链数据
async function initializeBlockchain() {
  console.log('🔗 初始化区块链数据...');
  
  try {
    // 创建初始用户
    const alice = blockchain.createUser('Alice');
    // const bob = blockchain.createUser('Bob');
    // const charlie = blockchain.createUser('Charlie');
    // const miner = blockchain.createUser('Miner');

    // 给用户铸造一些初始代币
    blockchain.mintTokens(alice.address, 1000);
    blockchain.mintTokens(bob.address, 500);

    // 挖第一个区块
    blockchain.minePendingTransactions(miner.address);

    // 创建一些示例交易
    blockchain.createTransaction(alice.address, bob.address, 100);
    blockchain.createTransaction(alice.address, charlie.address, 50);

    // 挖第二个区块
    blockchain.minePendingTransactions(miner.address);

    console.log('✅ 初始数据创建完成');
    console.log(`区块数量: ${blockchain.chain.length}`);
    console.log(`用户数量: ${blockchain.users.size}`);
    
  } catch (error) {
    console.error('❌ 初始化数据失败:', error);
  }
}

// ==================== API路由 ====================

// 根路径
app.get('/', (req, res) => {
  res.json({
    message: '🔗 Simple Blockchain API',
    version: '1.0.0',
    endpoints: {
      '/api/status': '获取区块链状态',
      '/api/users': '用户管理',
      '/api/transactions': '交易管理',
      '/api/mining': '挖矿操作',
      '/api/blocks': '区块信息'
    }
  });
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: Date.now(),
    blockchain: {
      blocks: blockchain.chain.length,
      users: blockchain.users.size
    }
  });
});

// 获取区块链状态
app.get('/api/status', (req, res) => {
  try {
    const stats = blockchain.getStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ==================== 用户管理 ====================

// 获取所有用户
app.get('/api/users', (req, res) => {
  try {
    const users = blockchain.getAllUsers();
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 创建新用户
app.post('/api/users', (req, res) => {
  try {
    const { name } = req.body;
    
    if (!name || typeof name !== 'string') {
      return res.status(400).json({
        success: false,
        error: '用户名是必需的'
      });
    }

    const user = blockchain.createUser(name.trim());
    const userInfo = blockchain.getUserInfo(name.trim());
    
    res.status(201).json({
      success: true,
      data: userInfo,
      message: `用户 ${name} 创建成功`
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// 获取用户信息
app.get('/api/users/:name', (req, res) => {
  try {
    const { name } = req.params;
    const userInfo = blockchain.getUserInfo(name);
    
    if (!userInfo) {
      return res.status(404).json({
        success: false,
        error: '用户不存在'
      });
    }

    res.json({
      success: true,
      data: userInfo
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ==================== 交易管理 ====================

// 创建转账交易
app.post('/api/transactions/transfer', (req, res) => {
  try {
    const { fromUser, toUser, amount } = req.body;
    
    if (!fromUser || !toUser || !amount) {
      return res.status(400).json({
        success: false,
        error: '发送方、接收方和金额都是必需的'
      });
    }

    // 获取用户地址
    const fromUserData = blockchain.getUser(fromUser);
    const toUserData = blockchain.getUser(toUser);

    if (!fromUserData) {
      return res.status(404).json({
        success: false,
        error: `发送方用户 ${fromUser} 不存在`
      });
    }

    if (!toUserData) {
      return res.status(404).json({
        success: false,
        error: `接收方用户 ${toUser} 不存在`
      });
    }

    const transaction = blockchain.createTransaction(
      fromUserData.address,
      toUserData.address,
      parseFloat(amount)
    );

    res.status(201).json({
      success: true,
      data: transaction.toJSON(),
      message: '转账交易已创建，等待挖矿确认'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// 铸造代币
app.post('/api/transactions/mint', (req, res) => {
  try {
    const { toUser, amount } = req.body;
    
    if (!toUser || !amount) {
      return res.status(400).json({
        success: false,
        error: '接收方和金额都是必需的'
      });
    }

    const toUserData = blockchain.getUser(toUser);
    if (!toUserData) {
      return res.status(404).json({
        success: false,
        error: `用户 ${toUser} 不存在`
      });
    }

    const transaction = blockchain.mintTokens(
      toUserData.address,
      parseFloat(amount)
    );

    res.status(201).json({
      success: true,
      data: transaction.toJSON(),
      message: '铸造交易已创建，等待挖矿确认'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// 获取待处理交易
app.get('/api/transactions/pending', (req, res) => {
  try {
    const pendingTxs = blockchain.pendingTransactions.map(tx => tx.toJSON());
    res.json({
      success: true,
      data: pendingTxs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取最近交易
app.get('/api/transactions/recent', (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const transactions = blockchain.getRecentTransactions(parseInt(limit));
    res.json({
      success: true,
      data: transactions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ==================== 挖矿操作 ====================

// 开始挖矿
app.post('/api/mining/start', async (req, res) => {
  try {
    const { minerUser } = req.body;
    
    if (!minerUser) {
      return res.status(400).json({
        success: false,
        error: '矿工用户名是必需的'
      });
    }

    const minerData = blockchain.getUser(minerUser);
    if (!minerData) {
      return res.status(404).json({
        success: false,
        error: `矿工用户 ${minerUser} 不存在`
      });
    }

    if (blockchain.pendingTransactions.length === 0) {
      return res.status(400).json({
        success: false,
        error: '没有待处理的交易'
      });
    }

    // 开始挖矿
    const startTime = Date.now();
    const block = blockchain.minePendingTransactions(minerData.address);
    const duration = Date.now() - startTime;

    res.json({
      success: true,
      data: {
        block: block.toJSON(),
        blockHeight: blockchain.chain.length - 1,
        miningDuration: duration,
        reward: blockchain.miningReward
      },
      message: '挖矿成功！新区块已添加到链上'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取挖矿信息
app.get('/api/mining/info', (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        difficulty: blockchain.difficulty,
        pendingTransactions: blockchain.pendingTransactions.length,
        miningReward: blockchain.miningReward
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ==================== 区块信息 ====================

// 获取最近区块
app.get('/api/blocks/recent', (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const blocks = blockchain.getRecentBlocks(parseInt(limit));
    res.json({
      success: true,
      data: blocks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取指定高度的区块
app.get('/api/blocks/:height', (req, res) => {
  try {
    const height = parseInt(req.params.height);
    
    if (height < 0 || height >= blockchain.chain.length) {
      return res.status(404).json({
        success: false,
        error: '区块不存在'
      });
    }

    const block = blockchain.chain[height];
    res.json({
      success: true,
      data: {
        ...block.toJSON(),
        height: height
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ==================== 验证功能 ====================

// 验证区块链
app.get('/api/validate', (req, res) => {
  try {
    const isValid = blockchain.isChainValid();
    res.json({
      success: true,
      data: {
        valid: isValid,
        message: isValid ? '区块链验证通过' : '区块链验证失败'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ==================== 错误处理 ====================

// 404处理
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'API接口不存在',
    message: `路径 ${req.method} ${req.path} 不存在`
  });
});

// 全局错误处理
app.use((error, req, res, next) => {
  console.error('API错误:', error);
  res.status(500).json({
    success: false,
    error: '服务器内部错误',
    message: error.message
  });
});

// 启动服务器
async function startServer() {
  // 先初始化区块链
  await initializeBlockchain();
  
  // 启动服务器
  app.listen(port, () => {
    console.log('🚀 ================================');
    console.log(`🌐 区块链API服务器启动成功!`);
    console.log(`📡 监听端口: ${port}`);
    console.log(`🔗 API地址: http://localhost:${port}/api`);
    console.log(`💊 健康检查: http://localhost:${port}/api/health`);
    console.log(`📊 区块链状态: http://localhost:${port}/api/status`);
    console.log('🚀 ================================\n');
    
    // 显示快速测试命令
    console.log('📋 快速测试命令:');
    console.log(`curl http://localhost:${port}/api/health`);
    console.log(`curl http://localhost:${port}/api/status`);
    console.log(`curl http://localhost:${port}/api/users`);
    console.log('');
    
    // 显示当前区块链状态
    const stats = blockchain.getStats();
    console.log('📊 当前区块链状态:');
    console.log(`   区块数量: ${stats.totalBlocks}`);
    console.log(`   交易数量: ${stats.totalTransactions}`);
    console.log(`   用户数量: ${stats.totalUsers}`);
    console.log(`   待处理交易: ${stats.pendingTransactions}`);
    console.log('');
  });
}

// 启动应用
startServer().catch(console.error);