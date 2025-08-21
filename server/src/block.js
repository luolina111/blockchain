// block.js
const crypto = require('crypto');

class Block {
    constructor(timestamp, transactions, previousHash = '') {
        this.previousHash = previousHash;
        this.timestamp = timestamp;
        this.transactions = transactions;
        this.nonce = 0;
        this.hash = this.calculateHash();
    }

    calculateHash() {
        return crypto.createHash('sha256')
            .update(this.previousHash + this.timestamp + JSON.stringify(this.transactions) + this.nonce)
            .digest('hex');
    }

    // 挖矿
    mineBlock(difficulty) {
        const target = Array(difficulty + 1).join('0');
        const startTime = Date.now();
        
        while (this.hash.substring(0, difficulty) !== target) {
            this.nonce++;
            this.hash = this.calculateHash();
        }

        const endTime = Date.now();
        console.log(`区块挖掘完成: ${this.hash}, 用时: ${endTime - startTime}ms`);
        
        return {
            hash: this.hash,
            nonce: this.nonce,
            timeTaken: endTime - startTime
        };
    }

    // 创建创世区块
    static createGenesisBlock() {
        return new Block(Date.parse('2024-01-01'), [], '0');
    }
}

module.exports = Block;