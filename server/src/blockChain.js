// blockchain.js
const Block = require('./block');
const Transaction = require('./transaction');
const { WalletManager } = require('./wallet');
const Miner = require('./miner');

class Blockchain {
    constructor() {
        this.chain = [Block.createGenesisBlock()];
        this.difficulty = 2;
        this.pendingTransactions = [];
        this.miningReward = 100;
        this.walletManager = new WalletManager();
        this.miner = new Miner(this);
    }

    // 获取最新区块
    getLatestBlock() {
        return this.chain[this.chain.length - 1];
    }

    // 添加交易
    addTransaction(fromAddress, toAddress, amount) {
        // 检查余额
        if (this.getAddressBalance(fromAddress) < amount) {
            throw new Error('余额不足');
        }

        const transaction = new Transaction(fromAddress, toAddress, amount);
        this.pendingTransactions.push(transaction);
        return transaction;
    }

    // 挖矿
    minePendingTransactions(minerAddress) {
        return this.miner.mine(minerAddress);
    }

    // 获取地址余额
    getAddressBalance(address) {
        let balance = 0;

        for (const block of this.chain) {
            for (const trans of block.transactions) {
                if (trans.fromAddress === address) {
                    balance -= trans.amount;
                }
                if (trans.toAddress === address) {
                    balance += trans.amount;
                }
            }
        }

        return balance;
    }

    // 获取地址的所有交易
    getAddressTransactions(address) {
        const transactions = [];

        for (const block of this.chain) {
            for (const trans of block.transactions) {
                if (trans.fromAddress === address || trans.toAddress === address) {
                    transactions.push({
                        ...trans,
                        blockHash: block.hash,
                        blockTimestamp: block.timestamp
                    });
                }
            }
        }

        return transactions.sort((a, b) => b.timestamp - a.timestamp);
    }

    // 获取统计信息
    getStats() {
        const totalTransactions = this.chain.reduce((total, block) => 
            total + block.transactions.length, 0
        );

        return {
            blockHeight: this.chain.length,
            totalTransactions: totalTransactions,
            pendingTransactions: this.pendingTransactions.length,
            difficulty: this.difficulty,
            miningReward: this.miningReward
        };
    }
}

module.exports = Blockchain;