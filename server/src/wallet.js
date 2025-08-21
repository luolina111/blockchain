// wallet.js
const crypto = require('crypto');

class Wallet {
    constructor() {
        this.address = crypto.randomBytes(32).toString('hex');
        this.privateKey = crypto.randomBytes(32).toString('hex');
        this.createdAt = Date.now();
    }

    getAddress() {
        return this.address;
    }

    getPrivateKey() {
        return this.privateKey;
    }
}

// 钱包管理器
class WalletManager {
    constructor() {
        this.wallets = new Map();
    }

    // 创建新钱包
    createWallet() {
        const wallet = new Wallet();
        this.wallets.set(wallet.address, wallet);
        return wallet;
    }

    // 获取钱包
    getWallet(address) {
        return this.wallets.get(address);
    }

    // 获取所有钱包
    getAllWallets() {
        return Array.from(this.wallets.values());
    }
}

module.exports = { Wallet, WalletManager };