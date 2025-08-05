import * as topojson from 'topojson-client'
import * as Cesium from "cesium"

const loadTopoJsonData = async (viewer) => {
    try {
        // 1. 加载TopoJSON文件
        const response = await fetch('/json/test.topojson')
        if (!response.ok) throw new Error(`HTTP错误! 状态: ${response.status}`)

        const topojsonData = await response.json()

        // 2. 验证数据结构
        if (!topojsonData.objects) {
            throw new Error('无效的TopoJSON格式：缺少objects属性')
        }

        // 3. 获取对象名称（使用第一个或指定名称）
        const objectKeys = Object.keys(topojsonData.objects)
        if (objectKeys.length === 0) {
            throw new Error('TopoJSON中没有找到任何对象')
        }

        // 使用第一个对象名，或替换为你的特定名称
        const objectName = objectKeys[0] // 或 'countries', 'states'等

        // 4. 转换为GeoJSON
        const geoJsonData = topojson.feature(topojsonData, topojsonData.objects[objectName])

        // 5. 加载到Cesium
        const dataSource = await Cesium.GeoJsonDataSource.load(geoJsonData)
        viewer.dataSources.add(dataSource)
        viewer.zoomTo(dataSource)

    } catch (error) {
        console.error('加载TopoJSON失败:', error)
        showErrorMessage(viewer, error.message)
    }
}

const showErrorMessage = (viewer, message) => {
    viewer.entities.add({
        position: Cesium.Cartesian3.fromDegrees(0, 0),
        label: {
            text: message,
            font: '14pt sans-serif',
            fillColor: Cesium.Color.RED,
            outlineColor: Cesium.Color.WHITE,
            outlineWidth: 2,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            showBackground: true,
            backgroundColor: new Cesium.Color(0.165, 0.165, 0.165, 0.7),
            pixelOffset: new Cesium.Cartesian2(0, -20)
        }
    })
}

export {
    loadTopoJsonData,
}
