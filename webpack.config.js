// webpack.config.js
import path from "path";
import nodeExternals from "webpack-node-externals";

export default {
  target: "node", // Tell Webpack it's a Node app
  mode: "production",
  entry: "./src/server.js", // your entry file
  output: {
    path: path.resolve("dist"),
    filename: "server.js",
  },
  externals: [nodeExternals()], // exclude node_modules
  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: {
          loader: "babel-loader",
          options: {
            presets: ["@babel/preset-env"],
          },
        },
      },
    ],
  },
};
