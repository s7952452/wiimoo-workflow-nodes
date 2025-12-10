/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./plugin/**/*.html", "./src/**/*.vue"],
    theme: {
        extend: {},
    },
    plugins: [
        function ({ addUtilities }) {
            const newUtilities = {
                ".flex": {
                    width: "100%",
                    height: "100%",
                },
                ".flex-row": {
                    width: "100%",
                },
                ".flex-col": {
                    height: "100%",
                },
            };

            addUtilities(newUtilities, ["responsive"]);
        },
    ],
};

