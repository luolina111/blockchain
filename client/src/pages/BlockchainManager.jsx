import React, { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:3002/api';

// 主应用组件
function BlockchainExplorer() {
    const [activeTab, setActiveTab] = useState('blocks'); // 默认显示区块页面
    const [stats, setStats] = useState(null);
    const [wallets, setWallets] = useState([]);
    const [blockchain, setBlockchain] = useState(null);
    const [error, setError] = useState('');

    // 获取数据的函数
    const fetchStats = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/stats`);
            const data = await response.json();
            setStats(data);
        } catch (err) {
            setError('无法获取统计信息');
        }
    };

    const fetchWallets = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/wallets`);
            const data = await response.json();
            setWallets(data);
        } catch (err) {
            setError('无法获取钱包信息');
        }
    };

    const fetchBlockchain = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/blockchain`);
            const data = await response.json();
            setBlockchain(data);
        } catch (err) {
            setError('无法获取区块链信息');
        }
    };

    useEffect(() => {
        setActiveTab('blocks'); // 默认显示区块页面
        fetchStats();
        fetchWallets();
        fetchBlockchain();
        
        const interval = setInterval(() => {
            fetchStats();
            fetchWallets();
            fetchBlockchain();
        }, 10000);
        
        return () => clearInterval(interval);
    }, []);

    const tabs = [
        { id: 'blocks', name: '区块' },
        { id: 'wallets', name: '钱包' },
        { id: 'transactions', name: '转账' },
        { id: 'mining', name: '挖矿' },
    ];

    return (
        <>
            <div className="app">
                <nav className="navbar">
                    <div className="nav-container">
                        <div className="nav-brand">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/>
                            </svg>
                            <h1>区块链浏览器</h1>
                        </div>
                    </div>
                </nav>

                <div className="main-container">
                    {/* 实时仪表盘 - 固定在顶部 */}
                    <Dashboard stats={stats} />

                    <div className="tab-nav">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
                            >
                                {tab.name}
                            </button>
                        ))}
                    </div>

                    {error && (
                        <div className="error-alert">
                            <span>{error}</span>
                            <button onClick={() => setError('')} className="error-close">×</button>
                        </div>
                    )}

                    {activeTab === 'blocks' && <BlocksView blockchain={blockchain} />}
                    {activeTab === 'wallets' && <WalletsView wallets={wallets} onUpdate={fetchWallets} />}
                    {activeTab === 'transactions' && <TransactionsView wallets={wallets} onUpdate={() => {fetchStats(); fetchWallets(); fetchBlockchain();}} />}
                    {activeTab === 'mining' && <MiningView wallets={wallets} onUpdate={() => {fetchStats(); fetchWallets(); fetchBlockchain();}} />}
                </div>
            </div>
        </>
    );
}

// 仪表板组件 - 现在作为顶部状态栏
function Dashboard({ stats }) {
    if (!stats) {
        return (
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-header">
                        <div className="stat-icon icon-blue">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/>
                            </svg>
                        </div>
                        <div className="stat-info">
                            <h3>区块高度</h3>
                            <p>加载中...</p>
                        </div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-header">
                        <div className="stat-icon icon-green">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                            </svg>
                        </div>
                        <div className="stat-info">
                            <h3>总交易数</h3>
                            <p>加载中...</p>
                        </div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-header">
                        <div className="stat-icon icon-yellow">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <circle cx="12" cy="12" r="10"/>
                                <polyline points="12,6 12,12 16,14"/>
                            </svg>
                        </div>
                        <div className="stat-info">
                            <h3>待处理交易</h3>
                            <p>加载中...</p>
                        </div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-header">
                        <div className="stat-icon icon-purple">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6z"/>
                            </svg>
                        </div>
                        <div className="stat-info">
                            <h3>挖矿难度</h3>
                            <p>加载中...</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="stats-grid">
            <div className="stat-card">
                <div className="stat-header">
                    <div className="stat-icon icon-blue">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/>
                        </svg>
                    </div>
                    <div className="stat-info">
                        <h3>区块高度</h3>
                        <p>{stats.blockHeight}</p>
                    </div>
                </div>
            </div>

            <div className="stat-card">
                <div className="stat-header">
                    <div className="stat-icon icon-green">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                        </svg>
                    </div>
                    <div className="stat-info">
                        <h3>总交易数</h3>
                        <p>{stats.totalTransactions}</p>
                    </div>
                </div>
            </div>

            <div className="stat-card">
                <div className="stat-header">
                    <div className="stat-icon icon-yellow">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="12" cy="12" r="10"/>
                            <polyline points="12,6 12,12 16,14"/>
                        </svg>
                    </div>
                    <div className="stat-info">
                        <h3>待处理交易</h3>
                        <p>{stats.pendingTransactions}</p>
                    </div>
                </div>
            </div>

            <div className="stat-card">
                <div className="stat-header">
                    <div className="stat-icon icon-purple">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6z"/>
                        </svg>
                    </div>
                    <div className="stat-info">
                        <h3>挖矿难度</h3>
                        <p>{stats.difficulty}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

// 区块视图组件
function BlocksView({ blockchain }) {
    if (!blockchain) {
        return <div className="loading">加载中...</div>;
    }

    return (
        <div>
            <h2 style={{marginBottom: '1.5rem'}}>区块信息</h2>
            {blockchain.chain.map((block, index) => (
                <div key={index} className="block-item">
                    <div className="block-header">
                        <h3 className="block-title">区块 #{index}</h3>
                        <span className="block-time">
                            {new Date(block.timestamp).toLocaleString()}
                        </span>
                    </div>
                    
                    <div className="block-details">
                        <div className="detail-item">
                            <span className="detail-label">哈希值</span>
                            <span className="detail-value">{block.hash}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">前一个区块</span>
                            <span className="detail-value">{block.previousHash || '创世区块'}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">随机数</span>
                            <span className="detail-value">{block.nonce}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">交易数量</span>
                            <span className="detail-value">{block.transactions.length}</span>
                        </div>
                    </div>

                    {block.transactions.length > 0 && (
                        <div className="transaction-list">
                            <h4 style={{marginBottom: '0.75rem'}}>交易记录</h4>
                            {block.transactions.map((tx, txIndex) => (
                                <div key={txIndex} className="transaction-item">
                                    <div>
                                        <div className="detail-label">从</div>
                                        <div className="transaction-address">
                                            {tx.fromAddress ? tx.fromAddress.slice(0, 10) + '...' : '挖矿奖励'}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="detail-label">到</div>
                                        <div className="transaction-address">
                                            {tx.toAddress.slice(0, 10)}...
                                        </div>
                                    </div>
                                    <div className="transaction-amount">
                                        {tx.amount} 币
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}

// 钱包视图组件
function WalletsView({ wallets, onUpdate }) {
    const [creating, setCreating] = useState(false);

    const createWallet = async () => {
        setCreating(true);
        try {
            const response = await fetch(`${API_BASE_URL}/wallet/create`, {
                method: 'POST'
            });
            if (response.ok) {
                onUpdate();
            }
        } catch (err) {
            console.error('创建钱包失败:', err);
        } finally {
            setCreating(false);
        }
    };

    return (
        <div>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'}}>
                <h2>钱包管理</h2>
                <button onClick={createWallet} disabled={creating} className="btn btn-primary">
                    {creating ? '创建中...' : '创建新钱包'}
                </button>
            </div>

            {wallets.length === 0 ? (
                <div className="empty-state">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
                    </svg>
                    <p>还没有钱包，创建一个开始使用吧！</p>
                </div>
            ) : (
                <div className="wallet-grid">
                    {wallets.map((wallet, index) => (
                        <div key={wallet.address} className="wallet-card">
                            <div className="wallet-header">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
                                </svg>
                                <h3>钱包 #{index + 1}</h3>
                            </div>
                            
                            <div className="wallet-address">
                                {wallet.address}
                            </div>
                            
                            <div className="wallet-balance">
                                {wallet.balance} 代币
                            </div>
                            
                            <p style={{color: '#666', fontSize: '0.9rem', marginTop: '0.5rem'}}>
                                创建时间: {new Date(wallet.createdAt).toLocaleString()}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// 交易视图组件
function TransactionsView({ wallets, onUpdate }) {
    const [fromAddress, setFromAddress] = useState('');
    const [toAddress, setToAddress] = useState('');
    const [amount, setAmount] = useState('');
    const [sending, setSending] = useState(false);
    const [message, setMessage] = useState('');

    const sendTransaction = async (e) => {
        e.preventDefault();
        setSending(true);
        setMessage('');

        try {
            const response = await fetch(`${API_BASE_URL}/transaction`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fromAddress,
                    toAddress,
                    amount: parseFloat(amount)
                })
            });

            const data = await response.json();
            
            if (response.ok) {
                setMessage('交易创建成功，等待矿工打包！');
                setFromAddress('');
                setToAddress('');
                setAmount('');
                onUpdate();
            } else {
                setMessage('错误: ' + data.error);
            }
        } catch (err) {
            setMessage('发送失败: ' + err.message);
        } finally {
            setSending(false);
        }
    };

    return (
        <div>
            <h2 style={{marginBottom: '1.5rem'}}>发送交易</h2>
            
            <div className="card">
                <form onSubmit={sendTransaction}>
                    <div className="form-group">
                        <label>发送方地址</label>
                        <select
                            value={fromAddress}
                            onChange={(e) => setFromAddress(e.target.value)}
                            className="form-control"
                            required
                        >
                            <option value="">选择发送方钱包</option>
                            {wallets.filter(w => w.balance > 0).map(wallet => (
                                <option key={wallet.address} value={wallet.address}>
                                    {wallet.address.slice(0, 20)}... (余额: {wallet.balance})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>接收方地址</label>
                        <select
                            value={toAddress}
                            onChange={(e) => setToAddress(e.target.value)}
                            className="form-control"
                            required
                        >
                            <option value="">选择接收方钱包</option>
                            {wallets.map(wallet => (
                                <option key={wallet.address} value={wallet.address}>
                                    {wallet.address.slice(0, 20)}... (余额: {wallet.balance})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>转账金额</label>
                        <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="form-control"
                            placeholder="输入转账金额"
                            required
                        />
                    </div>

                    <button type="submit" disabled={sending} className="btn btn-primary">
                        {sending ? '发送中...' : '发送交易'}
                    </button>
                </form>

                {message && (
                    <div className={message.includes('成功') ? 'success-message' : 'error-message'}>
                        {message}
                    </div>
                )}
            </div>

            {wallets.length === 0 && (
                <div className="empty-state">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="12" y1="6" x2="12" y2="12"/>
                        <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    <p>还没有钱包，请先创建钱包！</p>
                </div>
            )}
        </div>
    );
}

// 挖矿视图组件
function MiningView({ wallets, onUpdate }) {
    const [minerAddress, setMinerAddress] = useState('');
    const [mining, setMining] = useState(false);
    const [message, setMessage] = useState('');
    const [pendingTxs, setPendingTxs] = useState([]);

    // 获取待处理交易
    useEffect(() => {
        const fetchPendingTransactions = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/pending-transactions`);
                const data = await response.json();
                setPendingTxs(data);
            } catch (err) {
                console.error('获取待处理交易失败:', err);
            }
        };

        fetchPendingTransactions();
        const interval = setInterval(fetchPendingTransactions, 5000);
        return () => clearInterval(interval);
    }, []);

    const startMining = async () => {
        if (!minerAddress) {
            setMessage('请选择矿工地址');
            return;
        }

        setMining(true);
        setMessage('正在挖矿，请稍候...');

        try {
            const response = await fetch(`${API_BASE_URL}/mine`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ minerAddress })
            });

            const data = await response.json();
            
            if (response.ok) {
                setMessage(`挖矿成功！获得 ${data.reward} 代币奖励，用时 ${data.timeTaken}ms`);
                onUpdate();
            } else {
                setMessage('挖矿失败: ' + data.error);
            }
        } catch (err) {
            setMessage('挖矿失败: ' + err.message);
        } finally {
            setMining(false);
        }
    };

    return (
        <div>
            <h2 style={{marginBottom: '1.5rem'}}>挖矿控制台</h2>
            
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem'}}>
                {/* 挖矿控制面板 */}
                <div className="card">
                    <h3 style={{marginBottom: '1rem'}}>开始挖矿</h3>
                    
                    <div className="form-group">
                        <label>矿工钱包地址</label>
                        <select
                            value={minerAddress}
                            onChange={(e) => setMinerAddress(e.target.value)}
                            className="form-control"
                        >
                            <option value="">选择矿工钱包</option>
                            {wallets.map(wallet => (
                                <option key={wallet.address} value={wallet.address}>
                                    {wallet.address.slice(0, 20)}... (余额: {wallet.balance})
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        onClick={startMining}
                        disabled={mining || pendingTxs.length === 0}
                        className="btn btn-success"
                        style={{width: '100%'}}
                    >
                        {mining ? '挖矿中...' : '开始挖矿'}
                    </button>

                    <div style={{marginTop: '1rem', fontSize: '0.9rem', color: '#666'}}>
                        <p>• 挖矿奖励: 100 代币</p>
                        <p>• 待处理交易: {pendingTxs.length} 笔</p>
                        <p>• {pendingTxs.length === 0 ? '没有待处理交易时无法挖矿' : '点击开始挖矿打包交易'}</p>
                    </div>

                    {message && (
                        <div className={message.includes('成功') ? 'success-message' : 
                                      message.includes('挖矿中') ? 'success-message' : 'error-message'}>
                            {message}
                        </div>
                    )}
                </div>

                {/* 待处理交易 */}
                <div className="card">
                    <h3 style={{marginBottom: '1rem'}}>待处理交易 ({pendingTxs.length})</h3>
                    
                    <div style={{maxHeight: '400px', overflowY: 'auto'}}>
                        {pendingTxs.length === 0 ? (
                            <div className="empty-state">
                                <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
                                    <circle cx="12" cy="12" r="10"/>
                                    <polyline points="12,6 12,12 16,14"/>
                                </svg>
                                <p>暂无待处理交易</p>
                            </div>
                        ) : (
                            pendingTxs.map((tx, index) => (
                                <div key={index} className="transaction-item">
                                    <div>
                                        <div className="detail-label">从</div>
                                        <div className="transaction-address">
                                            {tx.fromAddress ? tx.fromAddress.slice(0, 15) + '...' : '挖矿奖励'}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="detail-label">到</div>
                                        <div className="transaction-address">
                                            {tx.toAddress.slice(0, 15)}...
                                        </div>
                                    </div>
                                    <div className="transaction-amount">
                                        {tx.amount}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {wallets.length === 0 && (
                <div className="empty-state">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6z"/>
                    </svg>
                    <p>还没有钱包，请先创建钱包作为矿工！</p>
                </div>
            )}
        </div>
    );
}

export default BlockchainExplorer;