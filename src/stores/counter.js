import { defineStore } from 'pinia'

// 使用 defineStore 定义 store
const cesiumStore = defineStore('counter', {
    state: () => {
        return {
            cesiumData:{}
        }
    },
    getters: {
        getCesiumData(state) {
            return state.cesiumData
        }
    },
    actions: {
        setCesiumData(data) {
            this.cesiumData = data
        },
    }
})

export default cesiumStore
