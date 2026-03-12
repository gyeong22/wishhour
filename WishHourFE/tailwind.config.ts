import type { Config } from "tailwindcss"

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],

  theme: {
    extend: {

      colors: {

        textMain: "#362F4F",
        textAccent: "#ECC497",

        buildingBack: "#5F4E7A",
        buildingMid: "#3D3B62",
        buildingFront: "#332F3B",

        windowBack: "#826C8F",
        windowMid: "#897987",
        windowCenter: "#ECC497"

      },

      fontSize: {

        xs: "13px",
        sm: "15px",
        base: "16px",
        lg: "24px",
        billboard: "36px",
        countdown: "48px"

      }

    }
  },

  plugins: []
} satisfies Config