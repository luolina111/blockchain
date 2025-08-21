// simple-blockchain.js - 完整的区块链实现
const crypto = require('crypto');

// 1. 交易类 - 表示一笔交易
class Transaction {
  constructor(fromAddress, toAddress, amount, type = 'transfer') {
    this.fromAddress = fromAddress;     // 发送方地址
    this.toAddress = toAddress;         // 接收方地址
    this.amount = amount;               // 交易金额
    this.type = type;                   // 交易类型：transfer(转账), mint(铸造), reward(奖励)
    this.timestamp = Date.now();       // 交易时间戳
    this.hash = this.calculateHash();  // 交易哈希
  }

  // 计算交易哈希 - 理论：哈希是数据的数字指纹
  calculateHash() {
    const data = this.fromAddress + this.toAddress + this.amount + this.timestamp + this.type;
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  // 转换为JSON格式，方便前端显示
  toJSON() {
    return {
      hash: this.hash,
      from: this.fromAddress,
      to: this.toAddress,
      amount: this.amount,
      type: this.type,
      timestamp: this.timestamp
    };
  }
}

// 2. 区块类 - 表示区块链中的一个区块
class Block {
  constructor(timestamp, transactions, previousHash = '') {
    this.timestamp = timestamp;           // 区块创建时间
    this.transactions = transactions;     // 区块包含的交易
    this.previousHash = previousHash;     // 上一个区块的哈希 - 这是链接的关键！
    this.nonce = 0;                      // 随机数，用于挖矿
    this.hash = this.calculateHash();    // 当前区块哈希
  }

  // 计算区块哈希 - 理论：区块哈希包含所有重要信息
  calculateHash() {
    const data = this.previousHash + 
                 this.timestamp + 
                 JSON.stringify(this.transactions) + 
                 this.nonce;
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  // 挖矿函数 - 理论：工作量证明(Proof of Work)
  // 目标：找到一个nonce值，使得区块哈希以指定数量的0开头
  mineBlock(difficulty) {
    const target = Array(difficulty + 1).join('0'); // 例如：difficulty=3，target="000"
    
    console.log(`⛏️  开始挖矿，难度：${difficulty}`);
    const startTime = Date.now();
    
    // 不断尝试不同的nonce值，直到找到符合条件的哈希
    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;                    // 增加nonce
      this.hash = this.calculateHash(); // 重新计算哈希
      
      // 每100万次尝试输出一次进度
      if (this.nonce % 1000000 === 0) {
        console.log(`   尝试次数: ${this.nonce.toLocaleString()}`);
      }
    }
    
    const endTime = Date.now();
    console.log(`✅ 挖矿成功！`);
    console.log(`   哈希: ${this.hash}`);
    console.log(`   nonce: ${this.nonce}`);
    console.log(`   用时: ${(endTime - startTime) / 1000} 秒`);
  }

  // 转换为JSON格式
  toJSON() {
    return {
      hash: this.hash,
      previousHash: this.previousHash,
      timestamp: this.timestamp,
      transactions: this.transactions.map(tx => tx.toJSON()),
      nonce: this.nonce
    };
  }
}

// 3. 用户类 - 管理用户信息
class User {
  constructor(name) {
    this.name = name;
    this.address = this.generateAddress();  // 生成唯一地址
    this.privateKey = this.generatePrivateKey(); // 生成私钥（简化版）
  }

  // 生成用户地址 - 理论：地址是用户的身份标识
  generateAddress() {
    const randomData = this.name + Date.now() + Math.random();
    const hash = crypto.createHash('sha256').update(randomData).digest('hex');
    return 'addr_' + hash.substring(0, 20); // 取前20位作为地址
  }

  // 生成私钥（简化版）
  generatePrivateKey() {
    return crypto.randomBytes(32).toString('hex');
  }

  toJSON() {
    return {
      name: this.name,
      address: this.address
      // 注意：实际应用中不应该暴露私钥
    };
  }
}

// 4. 主区块链类 - 核心控制器
class SimpleBlockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()]; // 区块链从创世区块开始
    this.difficulty = 2;                      // 挖矿难度（哈希前缀0的个数）
    this.pendingTransactions = [];           // 待处理的交易队列
    this.miningReward = 50;                  // 挖矿奖励
    this.users = new Map();                  // 用户数据库
  }

  // 创建创世区块 - 理论：区块链的第一个区块
  createGenesisBlock() {
    const genesisBlock = new Block(Date.now(), [], '0');
    genesisBlock.hash = genesisBlock.calculateHash();
    console.log('🌱 创世区块已创建');
    return genesisBlock;
  }

  // 获取最新区块
  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  // 创建用户
  createUser(name) {
    if (this.users.has(name)) {
      throw new Error(`用户 ${name} 已存在`);
    }

    const user = new User(name);
    this.users.set(name, user);
    
    console.log(`👤 用户创建：${name} (${user.address})`);
    return user;
  }

  // 获取用户
  getUser(name) {
    return this.users.get(name);
  }

  // 根据地址获取用户
  getUserByAddress(address) {
    for (const user of this.users.values()) {
      if (user.address === address) {
        return user;
      }
    }
    return null;
  }

  // 铸造代币 - 理论：系统创建新的代币
  mintTokens(toAddress, amount) {
    const mintTransaction = new Transaction(null, toAddress, amount, 'mint');
    this.pendingTransactions.push(mintTransaction);
    
    console.log(`🪙 铸造代币：${amount} → ${toAddress}`);
    return mintTransaction;
  }

  // 创建转账交易
  createTransaction(fromAddress, toAddress, amount) {
    // 检查发送方余额
    const senderBalance = this.getBalance(fromAddress);
    if (senderBalance < amount) {
      throw new Error(`余额不足！当前余额：${senderBalance}，尝试转账：${amount}`);
    }

    const transaction = new Transaction(fromAddress, toAddress, amount, 'transfer');
    this.pendingTransactions.push(transaction);
    
    console.log(`💸 创建转账：${amount} from ${fromAddress} to ${toAddress}`);
    return transaction;
  }

  // 挖矿处理待处理交易 - 理论：矿工打包交易到新区块
  minePendingTransactions(miningRewardAddress) {
    // 添加挖矿奖励交易
    const rewardTransaction = new Transaction(null, miningRewardAddress, this.miningReward, 'reward');
    this.pendingTransactions.push(rewardTransaction);

    // 创建新区块
    const block = new Block(
      Date.now(),
      [...this.pendingTransactions], // 复制待处理交易
      this.getLatestBlock().hash      // 链接到上一个区块
    );

    // 挖矿！这是区块链安全性的核心
    block.mineBlock(this.difficulty);

    // 将新区块添加到链上
    this.chain.push(block);
    
    // 清空待处理交易
    this.pendingTransactions = [];
    
    console.log(`🔗 新区块已添加到链上 (#${this.chain.length - 1})`);
    return block;
  }

  // 计算地址余额 - 理论：遍历整个区块链计算余额
  getBalance(address) {
    let balance = 0;

    // 遍历所有区块
    for (const block of this.chain) {
      // 遍历区块中的所有交易
      for (const transaction of block.transactions) {
        // 如果是发送方，减少余额
        if (transaction.fromAddress === address) {
          balance -= transaction.amount;
        }
        // 如果是接收方，增加余额
        if (transaction.toAddress === address) {
          balance += transaction.amount;
        }
      }
    }

    return Math.max(0, balance); // 余额不能为负
  }

  // 获取地址的交易历史
  getTransactionHistory(address) {
    const transactions = [];
    
    // 遍历所有区块和交易
    for (let blockIndex = 0; blockIndex < this.chain.length; blockIndex++) {
      const block = this.chain[blockIndex];
      for (const transaction of block.transactions) {
        if (transaction.fromAddress === address || transaction.toAddress === address) {
          transactions.push({
            ...transaction.toJSON(),
            blockHeight: blockIndex,
            blockHash: block.hash
          });
        }
      }
    }
    
    return transactions.reverse(); // 最新的在前面
  }

  // 验证区块链完整性 - 理论：确保没有被篡改
  isChainValid() {
    // 从第二个区块开始验证（跳过创世区块）
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      // 验证当前区块的哈希是否正确
      if (currentBlock.hash !== currentBlock.calculateHash()) {
        console.log('❌ 区块哈希无效:', i);
        return false;
      }

      // 验证链接是否正确
      if (currentBlock.previousHash !== previousBlock.hash) {
        console.log('❌ 区块链接断裂:', i);
        return false;
      }
    }

    console.log('✅ 区块链验证通过');
    return true;
  }

  // 获取网络统计信息
  getStats() {
    let totalTransactions = 0;
    for (const block of this.chain) {
      totalTransactions += block.transactions.length;
    }

    return {
      blockHeight: this.chain.length - 1,
      totalBlocks: this.chain.length,
      totalTransactions,
      totalUsers: this.users.size,
      pendingTransactions: this.pendingTransactions.length,
      difficulty: this.difficulty,
      isValid: this.isChainValid()
    };
  }

  // 获取最近的区块
  getRecentBlocks(count = 5) {
    const start = Math.max(0, this.chain.length - count);
    return this.chain.slice(start).reverse().map((block, index) => ({
      ...block.toJSON(),
      height: this.chain.length - 1 - index
    }));
  }

  // 获取最近的交易
  getRecentTransactions(count = 10) {
    const transactions = [];
    
    for (let i = this.chain.length - 1; i >= 0 && transactions.length < count; i--) {
      const block = this.chain[i];
      for (let j = block.transactions.length - 1; j >= 0 && transactions.length < count; j--) {
        transactions.push({
          ...block.transactions[j].toJSON(),
          blockHeight: i,
          blockHash: block.hash
        });
      }
    }
    
    return transactions;
  }

  // 根据用户名获取完整信息
  getUserInfo(username) {
    const user = this.getUser(username);
    if (!user) return null;

    return {
      ...user.toJSON(),
      balance: this.getBalance(user.address),
      transactionHistory: this.getTransactionHistory(user.address)
    };
  }

  // 获取所有用户信息
  getAllUsers() {
    const users = [];
    for (const user of this.users.values()) {
      users.push({
        ...user.toJSON(),
        balance: this.getBalance(user.address)
      });
    }
    return users;
  }
}

// 导出类供其他文件使用
module.exports = {
  SimpleBlockchain,
  Transaction,
  Block,
  User
};

// 如果直接运行此文件，执行演示
if (require.main === module) {
  console.log('🚀 区块链演示开始\n');
  
  // 创建区块链
  const myBlockchain = new SimpleBlockchain();
  
  // 创建用户
  const alice = myBlockchain.createUser('Alice');
  // const bob = myBlockchain.createUser('Bob');
  // const miner = myBlockchain.createUser('Miner');
  
  console.log('\n--- 初始状态 ---');
  console.log('Alice余额:', myBlockchain.getBalance(alice.address));
  console.log('Bob余额:', myBlockchain.getBalance(bob.address));
  
  // 铸造一些代币给Alice
  myBlockchain.mintTokens(alice.address, 1000);
  
  // 挖矿处理交易
  console.log('\n--- 第一次挖矿 ---');
  myBlockchain.minePendingTransactions(miner.address);
  
  console.log('\n--- 铸造后余额 ---');
  console.log('Alice余额:', myBlockchain.getBalance(alice.address));
  console.log('Miner余额:', myBlockchain.getBalance(miner.address));
  
  // Alice转账给Bob
  myBlockchain.createTransaction(alice.address, bob.address, 300);
  
  // 再次挖矿
  console.log('\n--- 第二次挖矿 ---');
  myBlockchain.minePendingTransactions(miner.address);
  
  console.log('\n--- 最终余额 ---');
  console.log('Alice余额:', myBlockchain.getBalance(alice.address));
  console.log('Bob余额:', myBlockchain.getBalance(bob.address));
  console.log('Miner余额:', myBlockchain.getBalance(miner.address));
  
  console.log('\n--- 网络统计 ---');
  console.log(myBlockchain.getStats());
  
  console.log('\n🎉 演示完成！');
}