# @tensora/subnet-sdk

Official SDK for interacting with Tensora SubnetRegistry on BSC.

## 📦 Installation

```bash
npm install @tensora/subnet-sdk
# or
yarn add @tensora/subnet-sdk
# or
pnpm add @tensora/subnet-sdk
```

## 🚀 Quick Start

### **Read-Only (No Private Key)**

```typescript
import { TensoraSubnetSDK } from '@tensora/subnet-sdk';

// Create SDK instance
const sdk = new TensoraSubnetSDK();

// Get total subnet count
const count = await sdk.getSubnetCount();
console.log(`Total subnets: ${count}`);

// Get subnet info
const subnet = await sdk.getSubnet(1n);
console.log(subnet.name, subnet.rpcUrl);

// List all active subnets
const subnets = await sdk.listAllSubnets();
subnets.forEach(s => console.log(s.name, s.chainId));
```

### **Write Operations (With Private Key)**

```typescript
import { TensoraSubnetSDK } from '@tensora/subnet-sdk';

// Create SDK with private key
const sdk = new TensoraSubnetSDK(
  'https://bsc-dataseed.binance.org',
  '0x...' // Your private key
);

// Register a new subnet
const txHash = await sdk.registerSubnet({
  name: 'My Subnet',
  description: 'My awesome subnet',
  rpcUrl: 'https://rpc.mysubnet.com',
  explorerUrl: 'https://explorer.mysubnet.com',
  chainId: 12345678,
  genesisHash: '0xabc...'
});

console.log('Subnet registered!', txHash);
```

## 📖 API Reference

### **Constructor**

```typescript
new TensoraSubnetSDK(rpcUrl?: string, privateKey?: Hex)
```

- `rpcUrl`: BSC RPC endpoint (default: public BSC RPC)
- `privateKey`: Optional private key for write operations

### **Read Methods**

#### `getSubnetCount(): Promise<bigint>`
Get total number of registered subnets.

```typescript
const count = await sdk.getSubnetCount();
```

#### `getSubnet(subnetId: bigint): Promise<SubnetInfo>`
Get detailed information about a subnet.

```typescript
const subnet = await sdk.getSubnet(1n);
console.log(subnet.name, subnet.chainId);
```

#### `getOwnerSubnets(owner: Address): Promise<bigint[]>`
Get all subnets owned by an address.

```typescript
const subnetIds = await sdk.getOwnerSubnets('0x...');
```

#### `listAllSubnets(): Promise<SubnetInfo[]>`
Get all active subnets.

```typescript
const subnets = await sdk.listAllSubnets();
```

### **Write Methods (Requires Private Key)**

#### `registerSubnet(params: RegisterSubnetParams): Promise<Hash>`
Register a new subnet.

```typescript
const txHash = await sdk.registerSubnet({
  name: 'Tensora L2',
  description: 'OP Stack L2 on BSC',
  rpcUrl: 'https://rpc.tensora.sh',
  explorerUrl: 'https://explorer.tensora.sh',
  chainId: 44444444,
  genesisHash: '0xd3104b2c0fc5b16bcb672d86fca3549131c1a736d49717072b8e244a1c66866a'
});
```

**Note**: Automatically approves 1000 TORA if allowance is insufficient.

## 🔑 **Constants**

```typescript
import { SUBNET_REGISTRY, TORA_TOKEN, REGISTRATION_FEE } from '@tensora/subnet-sdk';

console.log(SUBNET_REGISTRY); // 0x3419dfa79a415a4599b2142d30d73c49692829c6
console.log(TORA_TOKEN);      // 0x4444d14d522386647c29FD9cD9723F7339ac0F3c
console.log(REGISTRATION_FEE); // 1000000000000000000000n
```

## 💡 Examples

### **List All Subnets**

```typescript
import { TensoraSubnetSDK } from '@tensora/subnet-sdk';

const sdk = new TensoraSubnetSDK();

const subnets = await sdk.listAllSubnets();

console.log('Active Subnets:');
subnets.forEach((subnet, index) => {
  console.log(`${index + 1}. ${subnet.name}`);
  console.log(`   Chain ID: ${subnet.chainId}`);
  console.log(`   RPC: ${subnet.rpcUrl}`);
  console.log(`   Verified: ${subnet.verified ? 'Yes' : 'No'}`);
});
```

### **Register Your Subnet**

```typescript
import { TensoraSubnetSDK } from '@tensora/subnet-sdk';

const sdk = new TensoraSubnetSDK(
  'https://bsc-dataseed.binance.org',
  process.env.PRIVATE_KEY
);

// Register subnet
const txHash = await sdk.registerSubnet({
  name: 'My Gaming Subnet',
  description: 'High-performance gaming L2',
  rpcUrl: 'https://rpc.mygamingsubnet.com',
  explorerUrl: 'https://explorer.mygamingsubnet.com',
  chainId: 99999999,
  genesisHash: '0x123...'
});

console.log('✅ Subnet registered!');
console.log('TX:', `https://bscscan.com/tx/${txHash}`);

// Wait for confirmation
// Then get your subnets
const mySubnets = await sdk.getOwnerSubnets(account.address);
console.log('My subnets:', mySubnets);
```

### **Monitor Subnet Registry**

```typescript
import { TensoraSubnetSDK } from '@tensora/subnet-sdk';

const sdk = new TensoraSubnetSDK();

// Check every minute
setInterval(async () => {
  const count = await sdk.getSubnetCount();
  console.log(`Total subnets: ${count}`);
  
  const latest = await sdk.getSubnet(count);
  console.log(`Latest: ${latest.name} (Chain ${latest.chainId})`);
}, 60000);
```

## 🌐 **Network Info**

- **Contract**: `0x3419dfa79a415a4599b2142d30d73c49692829c6`
- **Network**: BSC Mainnet (Chain ID: 56)
- **TORA Token**: `0x4444d14d522386647c29FD9cD9723F7339ac0F3c`
- **Fee**: 1,000 TORA per subnet

## 🔗 **Links**

- [SubnetRegistry on BscScan](https://bscscan.com/address/0x3419dfa79a415a4599b2142d30d73c49692829c6)
- [TORA Token on BscScan](https://bscscan.com/address/0x4444d14d522386647c29FD9cD9723F7339ac0F3c)
- [Documentation](https://docs.tensora.sh)
- [Discord](https://discord.gg/tensora)

## 📄 License

MIT

