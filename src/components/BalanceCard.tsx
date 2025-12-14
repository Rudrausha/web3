interface BalanceCardProps {
    balance: string;
}

export const BalanceCard = ({ balance }: BalanceCardProps) => {
    if (!balance) {
        return null;
    }

    const isZeroBalance = balance.includes('0 ') || balance === '0';

    return (
        <div className="info-card balance-card">
            <h2 className="card-title">Balance Information</h2>
            <div className="info-form">
                <div className="info-field">
                    <span className="field-label">Current Balance</span>
                    <div className="field-value field-value-large">{balance}</div>
                </div>
            </div>
            {isZeroBalance && (
                <div style={{ 
                    marginTop: '1rem', 
                    padding: '0.875rem', 
                    background: 'rgba(255, 193, 7, 0.1)', 
                    borderRadius: '8px',
                    border: '1px solid rgba(255, 193, 7, 0.3)',
                    fontSize: '0.875rem',
                    color: 'var(--text-secondary)'
                }}>
                    <div style={{ fontWeight: '600', marginBottom: '0.25rem', color: '#FFC107' }}>
                        ℹ️ Zero Balance Notice
                    </div>
                    <div style={{ lineHeight: '1.5' }}>
                        Your balance is 0 because you don't have tokens on this network yet. This is normal! 
                        The network is connected and working correctly. To see a balance, you'll need to receive tokens on this network.
                    </div>
                </div>
            )}
        </div>
    )
}

