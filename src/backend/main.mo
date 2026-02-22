import Nat "mo:core/Nat";
import Map "mo:core/Map";
import Time "mo:core/Time";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type AccountType = { #checking; #savings };

  public type TransactionType = {
    #deposit;
    #withdrawal;
    #transfer;
  };

  public type Transaction = {
    id : Nat;
    accountNumber : Nat;
    transactionType : TransactionType;
    amount : Nat;
    balanceAfter : Nat;
    timestamp : Time.Time;
    description : Text;
  };

  public type Account = {
    owner : Principal;
    accountNumber : Nat;
    accountType : AccountType;
    balance : Nat;
  };

  public type UserProfile = {
    name : Text;
  };

  module AccountType {
    public func compare(t1 : AccountType, t2 : AccountType) : Order.Order {
      switch (t1, t2) {
        case (#checking, #savings) { #less };
        case (#savings, #checking) { #greater };
        case (_, _) { #equal };
      };
    };
  };

  let accounts = Map.empty<Nat, Account>();
  let nextAccountNumber = Map.empty<AccountType, Nat>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var balance = 0;
  let transactions = List.empty<Transaction>();
  var transactionCounter = 0;

  func fetchAccount(accountNumber : Nat, caller : Principal) : Account {
    let account = switch (accounts.get(accountNumber)) {
      case (null) { Runtime.trap("Account does not exist") };
      case (?account) { account };
    };
    if (account.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Cannot access account of another user without being admin");
    };
    account;
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func createAccount(accountType : AccountType) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create accounts");
    };

    let accountNumber = switch (nextAccountNumber.get(accountType)) {
      case (null) {
        switch (accountType) {
          case (#checking) { 100_000 };
          case (#savings) { 1_000_000 };
        };
      };
      case (?number) { number + 1 };
    };

    nextAccountNumber.add(accountType, accountNumber);
    let account : Account = {
      owner = caller;
      accountNumber;
      accountType;
      balance = 0;
    };

    accounts.add(accountNumber, account);
    accountNumber;
  };

  public query ({ caller }) func getAccount(accountNumber : Nat) : async Account {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view accounts");
    };
    fetchAccount(accountNumber, caller);
  };

  public shared ({ caller }) func deposit(accountNumber : Nat, amount : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can deposit");
    };
    if (amount == 0) { Runtime.trap("Deposit amount must not be zero") };
    let oldAccount = fetchAccount(accountNumber, caller);
    let newBalance = oldAccount.balance + amount;
    let newAccount : Account = {
      oldAccount with
      balance = newBalance;
    };

    accounts.add(accountNumber, newAccount);
    transactionCounter += 1;
    let transaction : Transaction = {
      id = transactionCounter;
      accountNumber = accountNumber;
      transactionType = #deposit;
      amount;
      balanceAfter = newBalance;
      timestamp = Time.now();
      description = "Deposit of " # amount.toText();
    };
    transactions.add(transaction);
    newBalance;
  };

  public shared ({ caller }) func withdraw(accountNumber : Nat, amount : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can withdraw");
    };
    let oldAccount = fetchAccount(accountNumber, caller);

    if (oldAccount.balance < amount) {
      Runtime.trap("Can't withdraw more than existing balance");
    };

    let newBalance = oldAccount.balance - amount;
    let newAccount : Account = {
      oldAccount with
      balance = newBalance;
    };

    accounts.add(accountNumber, newAccount);
    transactionCounter += 1;
    let transaction : Transaction = {
      id = transactionCounter;
      accountNumber = accountNumber;
      transactionType = #withdrawal;
      amount;
      balanceAfter = newBalance;
      timestamp = Time.now();
      description = "Withdrawal of " # amount.toText();
    };
    transactions.add(transaction);
    newBalance;
  };

  public shared ({ caller }) func transfer(fromAccountNumber : Nat, toAccountNumber : Nat, amount : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can transfer");
    };
    if (amount == 0) { Runtime.trap("Transfer amount must not be zero") };
    let fromAccount = fetchAccount(fromAccountNumber, caller);

    if (fromAccount.balance < amount) {
      Runtime.trap("Insufficient funds for transfer");
    };

    let toAccount = switch (accounts.get(toAccountNumber)) {
      case (null) { Runtime.trap("Target account does not exist") };
      case (?account) { account };
    };

    let newFromAccount : Account = {
      fromAccount with
      balance = fromAccount.balance - amount;
    };
    let newToAccount : Account = {
      toAccount with
      balance = toAccount.balance + amount;
    };

    accounts.add(fromAccountNumber, newFromAccount);
    accounts.add(toAccountNumber, newToAccount);

    transactionCounter += 1;
    let withdrawalTransaction : Transaction = {
      id = transactionCounter;
      accountNumber = fromAccountNumber;
      transactionType = #transfer;
      amount;
      balanceAfter = newFromAccount.balance;
      timestamp = Time.now();
      description = "Transfer to account " # toAccountNumber.toText();
    };
    transactions.add(withdrawalTransaction);

    transactionCounter += 1;
    let depositTransaction : Transaction = {
      id = transactionCounter;
      accountNumber = toAccountNumber;
      transactionType = #transfer;
      amount;
      balanceAfter = newToAccount.balance;
      timestamp = Time.now();
      description = "Transfer from account " # fromAccountNumber.toText();
    };
    transactions.add(depositTransaction);
  };

  public query ({ caller }) func getAccountTransactions(accountNumber : Nat) : async [Transaction] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view transactions");
    };
    let _ = fetchAccount(accountNumber, caller);
    transactions.toArray().filter(func(tx : Transaction) : Bool { tx.accountNumber == accountNumber });
  };
};
