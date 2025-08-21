// server.js
const express = require('express');
const cors = require('cors');
const Blockchain = require('./blockchain');

const app = express();
app.use(cors());
app.use(express.json());

// 创建区块链实例
const blockchain = new Blockchain();

// ============ 区块链相关 API ============

// 获取区块链信息
app.get('/api/blockchain', (req, res) => {
    res.json({
        chain: blockchain.chain,
        difficulty: blockchain.difficulty,
        pendingTransactions: blockchain.pendingTransactions,
        miningReward: blockchain.miningReward
    });
});

// 获取统计信息
app.get('/api/stats', (req, res) => {
    res.json(blockchain.getStats());
});

// 获取特定区块
app.get('/api/block/:index', (req, res) => {
    const index = parseInt(req.params.index);
    if (index >= 0 && index < blockchain.chain.length) {
        res.json(blockchain.chain[index]);
    } else {
        res.status(404).json({ error: '区块不存在' });
    }
});

// ============ 钱包相关 API ============

// 创建新钱包
app.post('/api/wallet/create', (req, res) => {
    try {
        const wallet = blockchain.walletManager.createWallet();
        res.json({
            address: wallet.getAddress(),
            privateKey: wallet.getPrivateKey(),
            createdAt: wallet.createdAt
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 获取钱包余额
app.get('/api/wallet/:address/balance', (req, res) => {
    const address = req.params.address;
    const balance = blockchain.getAddressBalance(address);
    res.json({ address, balance });
});

// 获取钱包交易历史
app.get('/api/wallet/:address/transactions', (req, res) => {
    const address = req.params.address;
    const transactions = blockchain.getAddressTransactions(address);
    res.json(transactions);
});

// 获取所有钱包
app.get('/api/wallets', (req, res) => {
    const wallets = blockchain.walletManager.getAllWallets().map(wallet => ({
        address: wallet.getAddress(),
        balance: blockchain.getAddressBalance(wallet.getAddress()),
        createdAt: wallet.createdAt
    }));
    res.json(wallets);
});

// ============ 交易相关 API ============

// 创建交易
app.post('/api/transaction', (req, res) => {
    try {
        const { fromAddress, toAddress, amount } = req.body;
        
        if (!fromAddress || !toAddress || !amount) {
            return res.status(400).json({ error: '缺少必要参数' });
        }

        const transaction = blockchain.addTransaction(fromAddress, toAddress, amount);
        
        res.json({ 
            message: '交易创建成功，等待打包', 
            transaction: transaction 
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// 获取待处理交易
app.get('/api/pending-transactions', (req, res) => {
    res.json(blockchain.pendingTransactions);
});

// ============ 挖矿相关 API ============

// 开始挖矿
app.post('/api/mine', (req, res) => {
    try {
        const { minerAddress } = req.body;
        
        if (!minerAddress) {
            return res.status(400).json({ error: '需要矿工地址' });
        }

        if (blockchain.pendingTransactions.length === 0) {
            return res.status(400).json({ error: '没有待处理的交易' });
        }

        const result = blockchain.minePendingTransactions(minerAddress);
        
        res.json({
            message: '挖矿成功！',
            ...result
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 初始化测试数据
function initializeTestData() {
    // 创建几个测试钱包
    const wallet1 = blockchain.walletManager.createWallet();
    const wallet2 = blockchain.walletManager.createWallet();
    const wallet3 = blockchain.walletManager.createWallet();
    
    console.log('测试钱包已创建：');
    console.log('钱包1:', wallet1.getAddress().slice(0, 20) + '...');
    console.log('钱包2:', wallet2.getAddress().slice(0, 20) + '...');
    console.log('钱包3:', wallet3.getAddress().slice(0, 20) + '...');
    
    // 给第一个钱包挖一些初始代币
    blockchain.minePendingTransactions(wallet1.getAddress());
    console.log('初始代币挖矿完成！');
}

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
    console.log(`区块链服务器运行在端口 ${PORT}`);
    initializeTestData();
});

module.exports = { app, blockchain };