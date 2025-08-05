import * as Cesium from "cesium"
import image from "../../public/banmian.jpg"

// 添加测试数据面图层Geojson
const loadGeojson = async (viewer, manager) => {
    try {
        const response = await fetch('/json/aaa.geojson')
        const geoJsonData = await response.json()

        // 存储所有点的经纬度（用于计算最终包围盒,用于viewer.camera.flyTo，写死坐标则不用计算）
        const allLongitudes = [];
        const allLatitudes = [];

        geoJsonData.features.forEach(feature => {
            let arr = []
            let coordinates = feature.geometry.coordinates[0]
            if (coordinates && coordinates.length > 0) {
                for (let item of coordinates) {

                    //用于计算viewer.camera.flyTo，写死坐标则不用计算
                    allLongitudes.push(item[0]);
                    allLatitudes.push(item[1]);

                    if (item && item.length > 0) {
                        for (let item2 of item) {
                            arr.push(item2)
                        }
                    }
                }
            }
            let properties = feature.properties
            //调用Primitive.js的add方法
            manager.add({
                id: properties,
                name: '测试面图层',
                type: 'polygon',
                positions: Cesium.Cartesian3.fromDegreesArray(arr),
                style: {
                    height: 0,
                    extrudedHeight: 10,
                    color: Cesium.Color.fromCssColorString('#ffcc12').withAlpha(0.5)
                },
                label: {
                    text: '测试面图层',
                    font: '20pt sans-serif',
                },
                mapName: '测试数据面图层Geojson'
            });

            // 计算包围盒,写死坐标则不用计算
            if (allLongitudes.length > 0) {
                const west = Math.min(...allLongitudes);
                const south = Math.min(...allLatitudes);
                const east = Math.max(...allLongitudes);
                const north = Math.max(...allLatitudes);

                // 转换为 Cesium.Rectangle 并缩放
                viewer.camera.flyTo({
                    destination: Cesium.Rectangle.fromDegrees(west, south, east, north),
                    padding: new Cesium.HeadingPitchRange(0, -0.5, 0) // 调整视角
                });
            }

        })
    } catch (error) {
        console.error('加载GeoJSON失败:', error)
    }
}

//添加测试数据点图层Geojson
const initCbzValue = async (viewer, manager) => {

    try {
        const response = await fetch('/json/Valve_CBZ_Point.geojson')
        const geoJsonData = await response.json()

        // 存储所有点的经纬度（用于计算最终包围盒,用于viewer.camera.flyTo，写死坐标则不用计算）
        const allLongitudes = [];
        const allLatitudes = [];

        geoJsonData.features.forEach(feature => {
            let properties = feature.properties
            //调用Primitive.js的add方法
            manager.add({
                id: properties,
                name: properties.name,
                type: 'billboard',
                position: Cesium.Cartesian3.fromDegrees(properties.longitude, properties.latitude),
                imageUrl: image,
                width: 40,
                height: 40,
                color: Cesium.Color.WHITE,
                scale: 1.0,
                label: {
                    text: properties.name,
                    font: 'bold 14px sans-serif',
                    fillColor: Cesium.Color.WHITE,
                    outlineColor: Cesium.Color.BLACK,
                    outlineWidth: 2,
                    pixelOffset: new Cesium.Cartesian2(-20, -30),
                    showBackground: true,
                    backgroundColor: new Cesium.Color(0.1, 0.1, 0.1, 0.7)
                },
                mapName: '测试数据点图层Geojson'
            });

            //用于计算viewer.camera.flyTo，写死坐标则不用计算
            allLongitudes.push(properties.longitude);
            allLatitudes.push(properties.latitude);
            // 计算包围盒
            if (allLongitudes.length > 0) {
                const west = Math.min(...allLongitudes);
                const south = Math.min(...allLatitudes);
                const east = Math.max(...allLongitudes);
                const north = Math.max(...allLatitudes);

                // 转换为 Cesium.Rectangle 并缩放
                viewer.camera.flyTo({
                    destination: Cesium.Rectangle.fromDegrees(west, south, east, north),
                    padding: new Cesium.HeadingPitchRange(0, -0.5, 0) // 调整视角
                });
            }

        })
    } catch (error) {
        console.error('加载GeoJSON失败:', error)
    }
}
export {
    loadGeojson,
    initCbzValue,
}
