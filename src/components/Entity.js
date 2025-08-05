/*
* *******************Entity API：高级API，使用简单，自动管理很多细节，适合快速开发和原型制作************
* */

import * as Cesium from "cesium"
import image from '../../public/image1.png'

//添加红线 entities
const addRedLine = async (viewer) => {
    var redLineWithLabel = viewer.entities.add({
        id: 'workingRoute',
        name: '上班路线', // 这个会显示在实体列表中
        polyline: {
            positions: Cesium.Cartesian3.fromDegreesArray([
                118.17447691302861, 39.68464633865583,
                118.17462413044507, 39.684642045851994,
                118.17467135114426, 39.684642045647614,
                118.17468702429889, 39.68390479418418,
                118.17465365543988, 39.68191578907756,
                118.17464974103235, 39.67970615628148,
                118.17465888830854, 39.67677131077327,
                118.17614574474527, 39.67674001916817,
                118.17614941266226, 39.676017663728615,
                118.17650827870281, 39.675998974774394,
            ]),
            width: 5,
            material: Cesium.Color.RED,
            // clampToGround: true //贴地
        },
        position: Cesium.Cartesian3.fromDegrees(118.17458953467259, 39.68257628373767),
        label: {  // 添加标签/标题
            text: '上班路线',
            font: '16pt sans-serif',
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            outlineWidth: 2,
            verticalOrigin: Cesium.VerticalOrigin.TOP,// LEFT, CENTER 或 RIGHT
            horizontalOrigin: Cesium.HorizontalOrigin.LEFT, // LEFT, CENTER 或 RIGHT
            pixelOffset: new Cesium.Cartesian2(0, -20),
            fillColor: Cesium.Color.WHITE,
            outlineColor: Cesium.Color.BLACK,
            showBackground: true,
            backgroundColor: new Cesium.Color(0.165, 0.165, 0.165, 0.7),
        }
    });
}

//添加标记点 entities
const addPoint = async (viewer) => {
    viewer.entities.add({
        id: 'company',
        name: '公司',
        position: Cesium.Cartesian3.fromDegrees(118.17418968653001, 39.68476605777856, 25), // 经度，纬度
        point: new Cesium.PointGraphics({
            pixelSize: 15, // 点的像素大小
            color: Cesium.Color.RED, // 点的颜色
            outlineColor: Cesium.Color.WHITE, // 边框颜色
            outlineWidth: 2, // 边框宽度
            heightReference: 0 // 高度参考（贴地）
        }),
        label: {
            text: '公司', // 标签文本
            font: '14px monospace', // 字体样式
            style: Cesium.LabelStyle.FILL_AND_OUTLINE, // 文字样式
            outlineColor: Cesium.Color.BLACK, // 文字轮廓颜色
            outlineWidth: 2, // 文字轮廓宽度
            showBackground: true, // 是否显示背景（可选）
            backgroundColor: new Cesium.Color(0.165, 0.165, 0.165, 0.8), // 背景颜色（可选）
            pixelOffset: new Cesium.Cartesian2(0, -25), // 标签相对于线的偏移（可选）
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER, // 标签水平对齐方式（可选）
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM // 标签垂直对齐方式（可选）
        }
    })
}

//添加面  extrudedHeight（面的厚度），0是一个平面
const addFace = (viewer) => {
    viewer.entities.add({
        id: 'entity-polygon-blue',
        name: '蓝色多边形 - Entity面',
        polygon: new Cesium.PolygonGraphics({
            hierarchy: [
                Cesium.Cartesian3.fromDegrees(118.17352696878989, 39.684621701430295),
                Cesium.Cartesian3.fromDegrees(118.17352309863958, 39.68488468563685),
                Cesium.Cartesian3.fromDegrees(118.17448812810589, 39.68491158265331),
                Cesium.Cartesian3.fromDegrees(118.17448619250554, 39.68459331211528)
            ],
            material: Cesium.Color.BLUE.withAlpha(0.5), // 半透明蓝色
            outline: true, // 显示边框
            outlineColor: Cesium.Color.BLUE, // 边框颜色
            extrudedHeight: 20, // 拉伸高度（米）
            // clampToGround: true //贴地
        })
    });
}

//添加面（带洞） extrudedHeight（面的厚度），0是一个平面
const surfaceWithHoles = (viewer) => {
    viewer.entities.add({
        id: 'entity-polygon-with-hole',
        name: '带洞多边形 - Entity面',
        polygon: new Cesium.PolygonGraphics({
            hierarchy: {
                positions: [
                    // 外边界
                    Cesium.Cartesian3.fromDegrees(118.1732230057491, 39.68610617952655),
                    Cesium.Cartesian3.fromDegrees(118.1731755282306, 39.686847493869884),
                    Cesium.Cartesian3.fromDegrees(118.17448013376774, 39.6867921850147),
                    Cesium.Cartesian3.fromDegrees(118.17443648793613, 39.68615775740744),
                    Cesium.Cartesian3.fromDegrees(118.17424340562931, 39.68607259985441)
                ],
                holes: [
                    // 内部洞
                    {
                        positions: [
                            Cesium.Cartesian3.fromDegrees(118.17346166333593, 39.68625882546602),
                            Cesium.Cartesian3.fromDegrees(118.17346536043075, 39.68667071509335),
                            Cesium.Cartesian3.fromDegrees(118.17427241329926, 39.686679296689405),
                            Cesium.Cartesian3.fromDegrees(118.17428351767964, 39.68631603499293),
                            Cesium.Cartesian3.fromDegrees(118.1742057744676, 39.68624738749949),
                        ]
                    }
                ]
            },
            material: Cesium.Color.RED.withAlpha(0.6),
            outline: true,
            outlineColor: Cesium.Color.DARKRED,
            extrudedHeight: 10,
        }),
        position: Cesium.Cartesian3.fromDegrees(118.17385037972798, 39.686461910217155, 20),
        label: {  // 添加标签/标题
            text: '带洞多边形 - Entity面',
            font: '16pt sans-serif',
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            outlineWidth: 2,
            verticalOrigin: Cesium.VerticalOrigin.CENTER,// LEFT, CENTER 或 RIGHT
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER, // LEFT, CENTER 或 RIGHT
            pixelOffset: new Cesium.Cartesian2(0, -20),
            fillColor: Cesium.Color.WHITE,
            outlineColor: Cesium.Color.BLACK,
            showBackground: true,
            backgroundColor: new Cesium.Color(0.165, 0.165, 0.165, 0.7),
        }
    });
}

//添加广告牌
const addBillboard = (viewer) => {
    let position = Cesium.Cartesian3.fromDegrees(118.17413913878987, 39.684207988318825)
    let entity = viewer.entities.add({
        position: position,
        billboard: {
            image: image,
            width: 32,
            height: 32,
            // color: Cesium.Color.BLUE //可以改变图片颜色
        },
        label: {
            text: '医院',
            font: '14pt sans-serif',
            fillColor: Cesium.Color.WHITE,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 2,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            pixelOffset: new Cesium.Cartesian2(0, -32)
        }
    });
}

//隐藏实体
const hideObject = object => {
    object.show = false
}

//根据id隐藏实体
const hideEntityById = (viewer, id) => {
    let entity = viewer.entities.getById(id);
    // viewer.entities.remove(entity)  删除实体
    if (entity) {
        entity.show = false;
    } else {
        console.warn('未找到ID为"' + id + '"的实体');
    }
}

//根据name隐藏实体
const hideEntityByName = (viewer, id) => {
    let entity = viewer.entities.getByName(name)[0];
    // viewer.entities.remove(entity)  删除实体
    if (entity) {
        entity.show = false;
    } else {
        console.warn('未找到名称为"' + name + '"的实体');
    }
}

export {
    addRedLine,
    addPoint,
    addFace,
    surfaceWithHoles,
    hideObject,
    hideEntityById,
    addBillboard,
}
