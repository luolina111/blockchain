// miner.js
const Block = require('./block');
const Transaction = require('./transaction');

class Miner {
    constructor(blockchain) {
        this.blockchain = blockchain;
    }

    // 挖矿
    mine(minerAddress) {
        // if (this.blockchain.pendingTransactions.length === 0) {
        //     // throw new Error('没有待处理的交易');
        //     console.log("⚠️ 没有待处理交易，但仍然挖一个空块");
        //     transactions = [];
        // }

        // 创建挖矿奖励交易
        const rewardTransaction = Transaction.createMiningReward(
            minerAddress, 
            this.blockchain.miningReward
        );

        // 准备要打包的交易
        const transactionsToPack = [
            rewardTransaction,
            ...this.blockchain.pendingTransactions
        ];

        // 创建新区块
        const newBlock = new Block(
            Date.now(),
            transactionsToPack,
            this.blockchain.getLatestBlock().hash
        );

        // 开始挖矿
        const miningResult = newBlock.mineBlock(this.blockchain.difficulty);
        
        // 将区块添加到链中
        this.blockchain.chain.push(newBlock);
        
        // 清空待处理交易
        this.blockchain.pendingTransactions = [];
        
        console.log(`挖矿成功！区块已添加到链中`);
        
        return {
            success: true,
            block: newBlock,
            reward: this.blockchain.miningReward,
            timeTaken: miningResult.timeTaken,
            hash: miningResult.hash,
            nonce: miningResult.nonce,
            transactionCount: transactionsToPack.length
        };
    }
}

module.exports = Miner;