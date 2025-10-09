function sum_to_n_a(n: number): number {
	// your code here
	// O(N)
	let result = 0;
	for (let i = 0; i <= n; i++) {
		result += i;
	}
	return result;
}

function sum_to_n_b(n: number): number {
	// your code here
	// O(1)
	return n * (n + 1) / 2;
}

function sum_to_n_c(n: number): number {
	// your code here
	// O(N)
	if (n < 1) return 0;
	return n + sum_to_n_a(n - 1);
}

console.log(sum_to_n_a(10));
console.log(sum_to_n_b(10));
console.log(sum_to_n_c(10));
