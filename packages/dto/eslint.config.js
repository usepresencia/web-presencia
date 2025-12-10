const tseslint = require("typescript-eslint");

module.exports = tseslint.config(
    ...tseslint.configs.recommended,
    {
        ignores: ["dist/**", "node_modules/**", "eslint.config.js"],
    },
    {
        rules: {
            "no-console": "warn",
            "@typescript-eslint/no-explicit-any": "warn",
            "@typescript-eslint/no-unused-vars": "warn",
            "@typescript-eslint/no-require-imports": "off"
        },
    }
);
