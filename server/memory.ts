export const printMemoryUsage = () => {
    const memoryUsage = process.memoryUsage().rss;

    console.log(`Memory usage: ${(memoryUsage / 1024 / 1024).toFixed(2)}MB`);
};
