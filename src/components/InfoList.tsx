import { useEffect } from 'react'
import {
    useAppKitState,
    useAppKitTheme,
    useAppKitEvents,
    useAppKitAccount,
    useWalletInfo
     } from '@reown/appkit/react'
import { useWaitForTransactionReceipt } from 'wagmi'

interface InfoListProps {
    hash: `0x${string}` | undefined;
    signedMsg: string;
}

export const InfoList = ({ hash, signedMsg }: InfoListProps) => {
    const kitTheme = useAppKitTheme();
    const state = useAppKitState();
    const {address, caipAddress, isConnected, status, embeddedWalletInfo } = useAppKitAccount();
    const events = useAppKitEvents()
    const { walletInfo } = useWalletInfo()

    const { data: receipt } = useWaitForTransactionReceipt({ 
        hash, 
        confirmations: 2,
        timeout: 300000,
        pollingInterval: 1000,
    })

    useEffect(() => {
        console.log("Events: ", events);
    }, [events]);

    useEffect(() => {
        console.log("Embedded Wallet Info: ", embeddedWalletInfo);
    }, [embeddedWalletInfo]);

  return (
    <>
        {/* Main Wallet Information Card - Side by Side Layout */}
        <div className="info-card wallet-main-card">
            <h2 className="card-title">Wallet Information</h2>
            <div className="wallet-info-grid">
                <div className="wallet-info-column">
                    <div className="info-field">
                        <span className="field-label">Connection Status</span>
                        <div className="field-value">
                            <span className={`status-badge ${isConnected ? 'status-connected' : 'status-disconnected'}`}>
                                {isConnected ? 'Connected' : 'Disconnected'}
                            </span>
                        </div>
                    </div>
                    
                    {address && (
                        <div className="info-field">
                            <span className="field-label">Wallet Address</span>
                            <div className="field-value field-value-address">{address}</div>
                        </div>
                    )}
                    
                    {caipAddress && (
                        <div className="info-field">
                            <span className="field-label">CAIP Address</span>
                            <div className="field-value field-value-address">{caipAddress}</div>
                        </div>
                    )}
                    
                    <div className="info-field">
                        <span className="field-label">Account Status</span>
                        <div className="field-value">{status || 'Unknown'}</div>
                    </div>
                </div>

                <div className="wallet-info-column">
                    {embeddedWalletInfo?.accountType && (
                        <div className="info-field">
                            <span className="field-label">Account Type</span>
                            <div className="field-value">{embeddedWalletInfo.accountType}</div>
                        </div>
                    )}
                    
                    {embeddedWalletInfo?.user?.email && (
                        <div className="info-field">
                            <span className="field-label">Email Address</span>
                            <div className="field-value">{embeddedWalletInfo.user.email}</div>
                        </div>
                    )}
                    
                    {embeddedWalletInfo?.user?.username && (
                        <div className="info-field">
                            <span className="field-label">Username</span>
                            <div className="field-value">{embeddedWalletInfo.user.username}</div>
                        </div>
                    )}
                    
                    {embeddedWalletInfo?.authProvider && (
                        <div className="info-field">
                            <span className="field-label">Auth Provider</span>
                            <div className="field-value">{embeddedWalletInfo.authProvider}</div>
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* Transaction Information Card */}
        {hash && (
            <div className="info-card">
                <h2 className="card-title">Transaction Details</h2>
                <div className="wallet-info-grid">
                    <div className="wallet-info-column">
                        <div className="info-field">
                            <span className="field-label">Transaction Hash</span>
                            <div className="field-value field-value-address">{hash}</div>
                        </div>
                        <div className="info-field">
                            <span className="field-label">Transaction Status</span>
                            <div className="field-value">
                                {receipt?.status !== undefined ? (
                                    <span className={`status-badge ${receipt.status === 'success' ? 'status-connected' : 'status-pending'}`}>
                                        {receipt.status === 'success' ? 'Success' : 'Pending'}
                                    </span>
                                ) : (
                                    <span className="status-badge status-pending">Processing...</span>
                                )}
                            </div>
                        </div>
                    </div>
                    {receipt && (
                        <div className="wallet-info-column">
                            <div className="info-field">
                                <span className="field-label">Block Number</span>
                                <div className="field-value">{receipt.blockNumber?.toString() || 'N/A'}</div>
                            </div>
                            <div className="info-field">
                                <span className="field-label">Gas Used</span>
                                <div className="field-value">{receipt.gasUsed?.toString() || 'N/A'}</div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* Signed Message Information Card */}
        {signedMsg && (
            <div className="info-card">
                <h2 className="card-title">Signed Message</h2>
                <div className="info-form">
                    <div className="info-field">
                        <span className="field-label">Message Signature</span>
                        <div className="field-value field-value-address">{signedMsg}</div>
                    </div>
                </div>
            </div>
        )}

        {/* Network & Settings Information Card */}
        <div className="info-card">
            <h2 className="card-title">Network & Settings</h2>
            <div className="wallet-info-grid">
                <div className="wallet-info-column">
                    <div className="info-field">
                        <span className="field-label">Active Chain</span>
                        <div className="field-value">{state.activeChain || 'Not Set'}</div>
                    </div>
                    <div className="info-field">
                        <span className="field-label">Selected Network ID</span>
                        <div className="field-value">{state.selectedNetworkId?.toString() || 'N/A'}</div>
                    </div>
                </div>
                <div className="wallet-info-column">
                    <div className="info-field">
                        <span className="field-label">Theme Mode</span>
                        <div className="field-value">{kitTheme.themeMode || 'dark'}</div>
                    </div>
                    <div className="info-field">
                        <span className="field-label">Modal State</span>
                        <div className="field-value">
                            <span className={`status-badge ${state.open ? 'status-connected' : 'status-disconnected'}`}>
                                {state.open ? 'Open' : 'Closed'}
                            </span>
                        </div>
                    </div>
                    <div className="info-field">
                        <span className="field-label">Loading State</span>
                        <div className="field-value">
                            <span className={`status-badge ${state.loading ? 'status-pending' : 'status-connected'}`}>
                                {state.loading ? 'Loading' : 'Ready'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Wallet Information Card */}
        {walletInfo && Object.keys(walletInfo).length > 0 && (
            <div className="info-card">
                <h2 className="card-title">Wallet Details</h2>
                <div className="info-form">
                    <div className="info-field">
                        <span className="field-label">Wallet Information</span>
                        <div className="field-value" style={{ maxHeight: '200px', overflowY: 'auto', fontFamily: 'monospace', fontSize: '0.875rem' }}>
                            {JSON.stringify(walletInfo, null, 2)}
                        </div>
                    </div>
                </div>
            </div>
        )}
    </>
  )
}
