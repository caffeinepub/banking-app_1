import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Account {
    balance: bigint;
    owner: Principal;
    accountType: AccountType;
    accountNumber: bigint;
}
export type Time = bigint;
export interface UserProfile {
    name: string;
}
export interface Transaction {
    id: bigint;
    transactionType: TransactionType;
    description: string;
    timestamp: Time;
    accountNumber: bigint;
    balanceAfter: bigint;
    amount: bigint;
}
export enum AccountType {
    checking = "checking",
    savings = "savings"
}
export enum TransactionType {
    deposit = "deposit",
    withdrawal = "withdrawal",
    transfer = "transfer"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createAccount(accountType: AccountType): Promise<bigint>;
    deposit(accountNumber: bigint, amount: bigint): Promise<bigint>;
    getAccount(accountNumber: bigint): Promise<Account>;
    getAccountTransactions(accountNumber: bigint): Promise<Array<Transaction>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    transfer(fromAccountNumber: bigint, toAccountNumber: bigint, amount: bigint): Promise<void>;
    withdraw(accountNumber: bigint, amount: bigint): Promise<bigint>;
}
