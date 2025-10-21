import {
  createPublicClient,
  createWalletClient,
  http,
  PublicClient,
  WalletClient,
  parseEther,
  formatEther,
  Address,
  Hash,
  Hex
} from 'viem';
import { bsc } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';

export const SUBNET_REGISTRY = '0x3419dfa79a415a4599b2142d30d73c49692829c6' as const;
export const TORA_TOKEN = '0x4444d14d522386647c29FD9cD9723F7339ac0F3c' as const;
export const REGISTRATION_FEE = parseEther('1000'); // 1000 TORA

export const SUBNET_REGISTRY_ABI = [
  {
    inputs: [
      { name: 'name', type: 'string' },
      { name: 'description', type: 'string' },
      { name: 'rpcUrl', type: 'string' },
      { name: 'explorerUrl', type: 'string' },
      { name: 'chainId', type: 'uint256' },
      { name: 'genesisHash', type: 'bytes32' }
    ],
    name: 'registerSubnet',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [{ name: 'subnetId', type: 'uint256' }],
    name: 'getSubnet',
    outputs: [
      {
        components: [
          { name: 'owner', type: 'address' },
          { name: 'name', type: 'string' },
          { name: 'description', type: 'string' },
          { name: 'rpcUrl', type: 'string' },
          { name: 'explorerUrl', type: 'string' },
          { name: 'chainId', type: 'uint256' },
          { name: 'active', type: 'bool' },
          { name: 'verified', type: 'bool' },
          { name: 'createdAt', type: 'uint256' }
        ],
        name: '',
        type: 'tuple'
      }
    ],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [],
    name: 'subnetCount',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [{ name: 'owner', type: 'address' }],
    name: 'getOwnerSubnets',
    outputs: [{ name: '', type: 'uint256[]' }],
    stateMutability: 'view',
    type: 'function'
  }
] as const;

export const TORA_ABI = [
  {
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ],
    name: 'approve',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' }
    ],
    name: 'allowance',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  }
] as const;

export interface SubnetInfo {
  owner: Address;
  name: string;
  description: string;
  rpcUrl: string;
  explorerUrl: string;
  chainId: bigint;
  active: boolean;
  verified: boolean;
  createdAt: bigint;
}

export interface RegisterSubnetParams {
  name: string;
  description: string;
  rpcUrl: string;
  explorerUrl: string;
  chainId: number;
  genesisHash: Hex;
}

export class TensoraSubnetSDK {
  private publicClient: PublicClient;
  private walletClient?: WalletClient;

  constructor(
    rpcUrl: string = 'https://bsc-dataseed.binance.org',
    privateKey?: Hex
  ) {
    this.publicClient = createPublicClient({
      chain: bsc,
      transport: http(rpcUrl)
    });

    if (privateKey) {
      const account = privateKeyToAccount(privateKey);
      this.walletClient = createWalletClient({
        account,
        chain: bsc,
        transport: http(rpcUrl)
      });
    }
  }

  /**
   * Register a new subnet
   */
  async registerSubnet(params: RegisterSubnetParams): Promise<Hash> {
    if (!this.walletClient) {
      throw new Error('Wallet client required for registration');
    }

    const account = this.walletClient.account;

    // Check TORA allowance
    const allowance = await this.publicClient.readContract({
      address: TORA_TOKEN,
      abi: TORA_ABI,
      functionName: 'allowance',
      args: [account.address, SUBNET_REGISTRY]
    });

    // Approve TORA if needed
    if (allowance < REGISTRATION_FEE) {
      const approveTx = await this.walletClient.writeContract({
        address: TORA_TOKEN,
        abi: TORA_ABI,
        functionName: 'approve',
        args: [SUBNET_REGISTRY, REGISTRATION_FEE]
      });

      await this.publicClient.waitForTransactionReceipt({ hash: approveTx });
    }

    // Register subnet
    const hash = await this.walletClient.writeContract({
      address: SUBNET_REGISTRY,
      abi: SUBNET_REGISTRY_ABI,
      functionName: 'registerSubnet',
      args: [
        params.name,
        params.description,
        params.rpcUrl,
        params.explorerUrl,
        BigInt(params.chainId),
        params.genesisHash
      ]
    });

    return hash;
  }

  /**
   * Get subnet information
   */
  async getSubnet(subnetId: bigint): Promise<SubnetInfo> {
    const result = await this.publicClient.readContract({
      address: SUBNET_REGISTRY,
      abi: SUBNET_REGISTRY_ABI,
      functionName: 'getSubnet',
      args: [subnetId]
    });

    return {
      owner: result[0],
      name: result[1],
      description: result[2],
      rpcUrl: result[3],
      explorerUrl: result[4],
      chainId: result[5],
      active: result[6],
      verified: result[7],
      createdAt: result[8]
    };
  }

  /**
   * Get total subnet count
   */
  async getSubnetCount(): Promise<bigint> {
    const count = await this.publicClient.readContract({
      address: SUBNET_REGISTRY,
      abi: SUBNET_REGISTRY_ABI,
      functionName: 'subnetCount'
    });

    return count;
  }

  /**
   * Get subnets owned by an address
   */
  async getOwnerSubnets(owner: Address): Promise<bigint[]> {
    const subnetIds = await this.publicClient.readContract({
      address: SUBNET_REGISTRY,
      abi: SUBNET_REGISTRY_ABI,
      functionName: 'getOwnerSubnets',
      args: [owner]
    });

    return subnetIds;
  }

  /**
   * List all active subnets
   */
  async listAllSubnets(): Promise<SubnetInfo[]> {
    const count = await this.getSubnetCount();
    const subnets: SubnetInfo[] = [];

    for (let i = 1n; i <= count; i++) {
      try {
        const subnet = await this.getSubnet(i);
        if (subnet.active) {
          subnets.push(subnet);
        }
      } catch (error) {
        console.error(`Failed to fetch subnet ${i}:`, error);
      }
    }

    return subnets;
  }
}

// Export everything
export { bsc } from 'viem/chains';
export type { PublicClient, WalletClient, Address, Hash, Hex } from 'viem';

