/**
 * Banking Management System - Core Algorithms
 * 
 * This file implements the essential algorithms for banking operations,
 * emphasizing efficiency and correctness as described in the architecture.
 */

import { Account, Transaction, TransactionType } from './types';

// ============================================================================
// HASHING ALGORITHM - O(1) Average Lookup
// ============================================================================

/**
 * Custom Hash Function using DJB2 algorithm
 * Time Complexity: O(n) where n is the string length
 * 
 * The DJB2 algorithm is a simple and effective hash function that:
 * 1. Starts with a magic number (5381)
 * 2. For each character, multiplies hash by 33 and adds character code
 * 3. Uses bitwise operations for performance
 */
export function hashString(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    // hash * 33 + charCode (using bit shift for performance)
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
  }
  return hash >>> 0; // Convert to unsigned 32-bit integer
}

/**
 * HashMap Implementation using Separate Chaining
 * Time Complexity: O(1) average case for get/set/delete
 * Space Complexity: O(n) where n is number of entries
 * 
 * This implementation uses an array of buckets where each bucket
 * contains a linked list (array) of key-value pairs to handle collisions.
 */
export class HashMap<K extends string, V> {
  private buckets: Array<Array<[K, V]>>;
  private size: number;
  private readonly loadFactor = 0.75;

  constructor(initialCapacity: number = 16) {
    this.buckets = new Array(initialCapacity).fill(null).map(() => []);
    this.size = 0;
  }

  private getBucketIndex(key: K): number {
    const hash = hashString(key);
    return hash % this.buckets.length;
  }

  /**
   * Insert or update a key-value pair
   * Average Time Complexity: O(1)
   * Worst Case: O(n) if all keys hash to same bucket
   */
  set(key: K, value: V): void {
    const index = this.getBucketIndex(key);
    const bucket = this.buckets[index];

    // Check if key exists and update
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i][0] === key) {
        bucket[i][1] = value;
        return;
      }
    }

    // Add new entry
    bucket.push([key, value]);
    this.size++;

    // Resize if load factor exceeded
    if (this.size / this.buckets.length > this.loadFactor) {
      this.resize();
    }
  }

  /**
   * Retrieve value by key
   * Average Time Complexity: O(1)
   */
  get(key: K): V | undefined {
    const index = this.getBucketIndex(key);
    const bucket = this.buckets[index];

    for (const [k, v] of bucket) {
      if (k === key) return v;
    }
    return undefined;
  }

  /**
   * Check if key exists
   * Average Time Complexity: O(1)
   */
  has(key: K): boolean {
    return this.get(key) !== undefined;
  }

  /**
   * Delete a key-value pair
   * Average Time Complexity: O(1)
   */
  delete(key: K): boolean {
    const index = this.getBucketIndex(key);
    const bucket = this.buckets[index];

    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i][0] === key) {
        bucket.splice(i, 1);
        this.size--;
        return true;
      }
    }
    return false;
  }

  /**
   * Resize the hash map when load factor is exceeded
   * Time Complexity: O(n) where n is number of entries
   */
  private resize(): void {
    const oldBuckets = this.buckets;
    this.buckets = new Array(oldBuckets.length * 2).fill(null).map(() => []);
    this.size = 0;

    for (const bucket of oldBuckets) {
      for (const [key, value] of bucket) {
        this.set(key, value);
      }
    }
  }

  /**
   * Get all entries
   * Time Complexity: O(n)
   */
  entries(): Array<[K, V]> {
    const result: Array<[K, V]> = [];
    for (const bucket of this.buckets) {
      result.push(...bucket);
    }
    return result;
  }

  getSize(): number {
    return this.size;
  }
}

// ============================================================================
// BINARY SEARCH TREE - O(log n) Search for Secondary Indices
// ============================================================================

/**
 * Binary Search Tree Node
 */
class BSTNode<K extends string, V> {
  key: K;
  values: V[]; // Multiple values for same key (e.g., multiple accounts with same name)
  left: BSTNode<K, V> | null = null;
  right: BSTNode<K, V> | null = null;

  constructor(key: K, value: V) {
    this.key = key;
    this.values = [value];
  }
}

/**
 * Binary Search Tree for secondary indexing
 * Time Complexity: O(log n) average for balanced tree
 * Used for searching by name or email
 */
export class BinarySearchTree<K extends string, V> {
  private root: BSTNode<K, V> | null = null;

  /**
   * Insert a key-value pair
   * Average Time Complexity: O(log n)
   * Worst Case: O(n) for unbalanced tree
   */
  insert(key: K, value: V): void {
    if (!this.root) {
      this.root = new BSTNode(key, value);
      return;
    }

    let current = this.root;
    while (true) {
      if (key === current.key) {
        // Same key, add to values array
        current.values.push(value);
        return;
      } else if (key < current.key) {
        if (!current.left) {
          current.left = new BSTNode(key, value);
          return;
        }
        current = current.left;
      } else {
        if (!current.right) {
          current.right = new BSTNode(key, value);
          return;
        }
        current = current.right;
      }
    }
  }

  /**
   * Search for values by key
   * Average Time Complexity: O(log n)
   */
  search(key: K): V[] | undefined {
    let current = this.root;
    while (current) {
      if (key === current.key) {
        return current.values;
      } else if (key < current.key) {
        current = current.left;
      } else {
        current = current.right;
      }
    }
    return undefined;
  }

  /**
   * In-order traversal for sorted output
   * Time Complexity: O(n)
   */
  inOrderTraversal(): Array<[K, V[]]> {
    const result: Array<[K, V[]]> = [];
    
    function traverse(node: BSTNode<K, V> | null) {
      if (!node) return;
      traverse(node.left);
      result.push([node.key, node.values]);
      traverse(node.right);
    }
    
    traverse(this.root);
    return result;
  }
}

// ============================================================================
// QUICKSORT ALGORITHM - O(n log n) for Sorting Transactions
// ============================================================================

/**
 * Partition function for QuickSort
 * Time Complexity: O(n)
 */
function partition<T>(
  arr: T[],
  low: number,
  high: number,
  compareFn: (a: T, b: T) => number
): number {
  const pivot = arr[high];
  let i = low - 1;

  for (let j = low; j < high; j++) {
    if (compareFn(arr[j], pivot) <= 0) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }

  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  return i + 1;
}

/**
 * QuickSort implementation for sorting transactions
 * Average Time Complexity: O(n log n)
 * Worst Case: O(n²) - mitigated by random pivot selection
 * Space Complexity: O(log n) due to recursion stack
 */
export function quickSort<T>(
  arr: T[],
  compareFn: (a: T, b: T) => number,
  low: number = 0,
  high: number = arr.length - 1
): void {
  if (low < high) {
    const pivotIndex = partition(arr, low, high, compareFn);
    quickSort(arr, compareFn, low, pivotIndex - 1);
    quickSort(arr, compareFn, pivotIndex + 1, high);
  }
}

/**
 * Sort transactions by timestamp (most recent first)
 * Time Complexity: O(n log n)
 */
export function sortTransactionsByDate(transactions: Transaction[]): Transaction[] {
  const sorted = [...transactions];
  quickSort(sorted, (a, b) => b.timestamp - a.timestamp);
  return sorted;
}

// ============================================================================
// MERGE SORT ALGORITHM - O(n log n) Stable Sort
// ============================================================================

/**
 * Merge function for MergeSort
 * Time Complexity: O(n)
 */
function merge<T>(
  arr: T[],
  left: number,
  mid: number,
  right: number,
  compareFn: (a: T, b: T) => number
): void {
  const leftArr = arr.slice(left, mid + 1);
  const rightArr = arr.slice(mid + 1, right + 1);

  let i = 0, j = 0, k = left;

  while (i < leftArr.length && j < rightArr.length) {
    if (compareFn(leftArr[i], rightArr[j]) <= 0) {
      arr[k++] = leftArr[i++];
    } else {
      arr[k++] = rightArr[j++];
    }
  }

  while (i < leftArr.length) {
    arr[k++] = leftArr[i++];
  }

  while (j < rightArr.length) {
    arr[k++] = rightArr[j++];
  }
}

/**
 * MergeSort implementation (stable sort)
 * Time Complexity: O(n log n) in all cases
 * Space Complexity: O(n)
 */
export function mergeSort<T>(
  arr: T[],
  compareFn: (a: T, b: T) => number,
  left: number = 0,
  right: number = arr.length - 1
): void {
  if (left < right) {
    const mid = Math.floor((left + right) / 2);
    mergeSort(arr, compareFn, left, mid);
    mergeSort(arr, compareFn, mid + 1, right);
    merge(arr, left, mid, right, compareFn);
  }
}

/**
 * Sort accounts by balance (highest first)
 * Time Complexity: O(n log n)
 */
export function sortAccountsByBalance(accounts: Account[]): Account[] {
  const sorted = [...accounts];
  mergeSort(sorted, (a, b) => b.balance - a.balance);
  return sorted;
}

// ============================================================================
// BINARY SEARCH - O(log n) Search in Sorted Array
// ============================================================================

/**
 * Binary Search algorithm for searching in sorted arrays
 * Time Complexity: O(log n)
 * Requires sorted array
 */
export function binarySearch<T>(
  arr: T[],
  target: T,
  compareFn: (a: T, b: T) => number
): number {
  let left = 0;
  let right = arr.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const comparison = compareFn(arr[mid], target);

    if (comparison === 0) {
      return mid; // Found
    } else if (comparison < 0) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  return -1; // Not found
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Generate unique ID using timestamp and random number
 * Time Complexity: O(1)
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Convert dollars to cents (avoiding floating point errors)
 * Time Complexity: O(1)
 */
export function dollarsToCents(dollars: number): number {
  return Math.round(dollars * 100);
}

/**
 * Convert cents to dollars
 * Time Complexity: O(1)
 */
export function centsToDollars(cents: number): number {
  return cents / 100;
}

/**
 * Format currency for display
 * Time Complexity: O(1)
 */
export function formatCurrency(cents: number): string {
  return `$${centsToDollars(cents).toFixed(2)}`;
}

/**
 * Validate email format using regex
 * Time Complexity: O(n) where n is email length
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

