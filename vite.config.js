import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import cesium from 'vite-plugin-cesium'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
      vue(),
    cesium()
  ],
  // assetsInclude: ['**/*.topojson'],
  server: {
    host: "0.0.0.0",
    port: 8080,
    // https: false,
    // proxy: {
    //   '/arcgis-proxy': {
    //     target: 'http://60.2.176.226:9998',
    //     changeOrigin: true,
    //     rewrite: (path) => path.replace(/^\/arcgis-proxy/, '/server'),
    //     headers: {
    //       // 如果需要特殊头
    //       'Accept': 'application/json'
    //     }
    //   }
    // },
    // resolve: {
    //   alias: {
    //     '@': path.resolve(__dirname, './src'),
    //     '@components': path.resolve(__dirname, 'src/components'),
    //     '@assets': path.resolve(__dirname, 'src/assets'),
    //     cesium: 'cesium/Build/Cesium'
    //   }
    // },
    // optimizeDeps: {
    //   exclude: ['cesium']
    // },
    // build: {
    //   chunkSizeWarningLimit: 3000
    // }
  },
})
