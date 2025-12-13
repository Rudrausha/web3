interface BalanceCardProps {
    balance: string;
}

export const BalanceCard = ({ balance }: BalanceCardProps) => {
    if (!balance) {
        return null;
    }

    return (
        <div className="info-card balance-card">
            <h2 className="card-title">Balance Information</h2>
            <div className="info-form">
                <div className="info-field">
                    <span className="field-label">Current Balance</span>
                    <div className="field-value field-value-large">{balance}</div>
                </div>
            </div>
        </div>
    )
}

