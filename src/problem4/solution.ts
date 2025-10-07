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
	let i = 1;
	let j = n;
	let total = 0;
	while (i < j) {
		total += i + j;
		i++;
		j--;
	}
	return total + (i === j ? i : 0);
}

console.log(sum_to_n_a(10));
console.log(sum_to_n_b(10));
console.log(sum_to_n_c(10));
