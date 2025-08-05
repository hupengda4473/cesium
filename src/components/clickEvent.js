/*
* *** 点击事件 *************
* */

import * as Cesium from "cesium"
import * as Entity from "./Entity";
import {hidePrimitiveObject} from "./Primitive";



//添加点击事件 - 点击任何地方
const initClickEvent = (viewer, manager) => {

    const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
    handler.setInputAction((movement) => {
        // 获取点击位置的经纬度坐标
        const cartesian = viewer.camera.pickEllipsoid(
            movement.position,
            viewer.scene.globe.ellipsoid
        );

        if (cartesian) {
            // 转换为经纬度（WGS84）
            const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
            const longitude = Cesium.Math.toDegrees(cartographic.longitude);
            const latitude = Cesium.Math.toDegrees(cartographic.latitude);
            const height = cartographic.height;

            // 在控制台输出坐标
            console.log('点击位置坐标:', { longitude, latitude, height });
            // 在控制台输出相机参数
            console.log('当前相机参数:', {
                position: {
                    "x": Cesium.Math.toDegrees(viewer.camera.position.x),
                    "y": Cesium.Math.toDegrees(viewer.camera.position.y),
                    "z": Cesium.Math.toDegrees(viewer.camera.position.z),
                },
                heading: viewer.camera.heading,
                pitch: viewer.camera.pitch,
                roll: viewer.camera.roll
            });
        }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    // 点击事件处理 - 用于查看点击的实体信息
    viewer.cesiumWidget.screenSpaceEventHandler.setInputAction(function onLeftClick(event) {
        const pickedObject = viewer.scene.pick(event.position);

        if (Cesium.defined(pickedObject)) {
            if (pickedObject.id instanceof Cesium.Entity) {
                console.log("点击了 Entity:", pickedObject.id);
                //点击隐藏事件
                Entity.hideObject(pickedObject.id)
            } else if (pickedObject.primitive) {
                console.log("点击了 Primitive:", manager.getById(pickedObject.id));
                console.log(pickedObject.id);
                // 进一步检查是否是GeometryInstance
                if (pickedObject.primitive instanceof Cesium.Primitive) {
                    console.log('这是一个Primitive几何体');
                }
                manager.hideById(pickedObject.id)//点击隐藏事件
            }
        }

    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);
}

export {
    initClickEvent,
}


