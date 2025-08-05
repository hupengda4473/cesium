/*
 * ******************* Primitive API：底层API，性能更好，控制更精细，适合大量数据和复杂场景 ************
 * */

import * as Cesium from "cesium"

//隐藏实体
const hidePrimitiveObject = object => {
    object.show = false
}


/**
 * Primitive API使用类，内含：添加方法、工具方法、创建方法、操作方法、更新方法、私有样式更新方法、查询方法和销毁方法
 * 1. 添加方法 add
 * 2. 工具方法 （私有）: _generateRandomMapName
 * 3. 创建方法（私有，如非需要不必查看，仅供class内部调用）： _createPoint、_createPolyline、_createPolygon、_createBillboard、_createLabel、_calculateLabelPosition
 * 4. 操作方法： removeById、removeByName、hideById、hideByName、showById、showByName、hideByType、showByType、removeByMapName、hideByMapName、showByMapName、getByMapName
 * 5. 更新方法： updateLabelText、updateLabelStyle、updateBillboardImage、updateLabelTextByName、updateLabelStyleByName、updateBillboardImageByName、updateStyleById、updateStyleByName
 * 6. 私有样式更新方法： _updatePointStyle、_updatePolylineStyle、_updatePolygonStyle、_updateBillboardStyle
 * 7. 查询方法： getById、getByName、getByType、getAll
 * 8. 销毁方法： destroyManager
 */
class UltimatePrimitiveManager {
    constructor(viewer) {
        this._viewer = viewer;

        // 图形集合
        this._pointCollection = new Cesium.PointPrimitiveCollection();
        this._polylineCollection = new Cesium.PrimitiveCollection();
        this._polygonCollection = new Cesium.PrimitiveCollection();
        this._billboardCollection = new Cesium.BillboardCollection();
        this._labelCollection = new Cesium.LabelCollection();

        // 添加到场景
        const primitives = this._viewer.scene.primitives;
        primitives.add(this._pointCollection);
        primitives.add(this._polylineCollection);
        primitives.add(this._polygonCollection);
        primitives.add(this._billboardCollection);
        primitives.add(this._labelCollection);

        // 索引结构
        this._idMap = new Map();       // ID到元素的映射 {primitive, label, billboard}
        this._nameMap = new Map();     // Name到ID数组的映射（支持多个实例同名）
        this._typeMap = new Map([      // 类型到集合的映射
            ['point', this._pointCollection],
            ['polyline', this._polylineCollection],
            ['polygon', this._polygonCollection],
            ['billboard', this._billboardCollection]
        ]);
        this._mapNameMap = new Map(); // mapName到ID数组的映射

        // 元数据存储
        this._metadata = new Map();
    }

    // ==================== 添加方法 ====================
    /**
     * 添加图形元素
     * @param {Object} options - 配置选项
     * @param {string | number | Object} options.id - 实例id（唯一）
     * @param {string | number} [options.name] - 实例名称（不做任何展示，用来根据name批量操作实例）
     * @param {string} options.type - 实例类型（point、polyline、polygon、billboard）
     * @param {Cesium.Cartesian3.fromDegreesArray} options.positions - 实例坐标位置
     * @param {Cesium.Cartesian3.fromDegreesArray} [options.hole] - 空洞（options.type为polygon时，在polygon内部裁剪一个空洞）
     * @param {number} [options.scale] - 广告牌实例图片缩放大小
     * @param {Cesium.Color} [options.color] - 广告牌图片颜色
     * @param {number} [options.width] - options.type为广告牌billboard时，指图片宽度
     * @param {number} [options.height] - options.type为广告牌billboard时，指图片高度
     * @param {import()} [options.imageUrl] - 图片地址（options.type为广告牌billboard时，要显示的图片）
     * @param {string | number | Object} [options.mapName] - 实例地图名称,自定义属性，不坐任何展示,用于给实例分组，方便操作整组实力的显示隐藏等
     * @param {Object} [options.style] - 实例样式
     * @param {number} [options.style.extrudedHeight] - 多边形拉伸高度（多边形的高度）
     * @param {Cesium.PerInstanceColorAppearance} [options.style.vertexFormat] - 顶点格式,控制几何体的顶点数据生成方式（位置（position）、法线（normal）、纹理坐标（st）、颜色（color））
     * @param {Cesium.Color | Array} [options.style.color] - 点或线实例颜色，（options.type为线polyline时，传数组则是渐变色的线）
     * @param {number} [options.style.pixelSize] - options.type为广告牌point时，指点的大小
     * @param {number} [options.style.glowPower] - 发光强度（0.0 ~ 1.0）
     * @param {number} [options.style.translucency] - 控制材质整体的半透明程度，影响颜色透明度、光照穿透效果（0.0 ~ 1.0,0是不透明，1是全透明）
     * @param {Cesium.Color} [options.style.outlineColor] - options.type为广告牌point时，指点的外边框颜色
     * @param {number} [options.style.outlineWidth] - options.type为广告牌point时，指点的外边框大小
     * @param {number} [options.style.arcType] - 实例如何贴合地球表面, Cesium.ArcType.GEODESIC（默认）,线段会沿大圆路径弯曲;Cesium.ArcType.RHUMB恒向线（等角航线）.线段保持固定方位角;Cesium.ArcType.NONE直线（笛卡尔空间直线），忽略地球曲率
     * @param {Object} [options.label] - 实例标题
     * @param {string} [options.label.text] - 实例标题名称
     * @param {string} [options.label.font] - 实例标题字体和大小
     * @param {Cesium.Color} [options.label.fillColor] - 实例标题字体颜色
     * @param {Cesium.Color} [options.label.outlineColor] - 实例标题字体外边框颜色
     * @param {number} [options.label.outlineWidth] - 实例标题字体外边框大小
     * @param {Cesium.Cartesian2} [options.label.pixelOffset] - 实例标题偏移
     * @param {boolean} [options.label.showBackground] - 实例标题是否显示背景颜色
     * @param {Cesium.Color} [options.label.backgroundColor] - 实例标题背景颜色
     * @param {number} [options.label.verticalOrigin] - 实例标题垂直高度
     */
    add(options) {
        // 验证必要参数
        if (!options.id) throw new Error('id is required');
        if (!options.type) throw new Error('type is required');
        if (this._idMap.has(options.id)) {
            throw new Error(`ID ${options.id} already exists`);
        }

        // 处理mapName - 如果没有提供则生成随机唯一值
        const mapName = options.mapName || this._generateRandomMapName();
        options.mapName = mapName;

        // 创建图形元素
        let element = {
            primitive: null,
            label: null,
            billboard: null,
            mapName: mapName
        };

        switch (options.type) {
            case 'point':
                element.primitive = this._createPoint(options);
                break;
            case 'polyline':
                element.primitive = this._createPolyline(options);
                break;
            case 'polygon':
                element.primitive = this._createPolygon(options);
                break;
            case 'billboard':
                element.billboard = this._createBillboard(options);
                break;
            default:
                throw new Error(`Unsupported type: ${options.type}`);
        }

        // 创建Label（如果有配置）
        if (options.label) {
            const target = element.billboard || element.primitive;
            element.label = this._createLabel(options, target);
        }

        // 存储元数据
        this._metadata.set(options.id, {
            id: options.id,
            name: options.name || '',
            type: options.type,
            hasLabel: !!options.label,
            hasBillboard: options.type === 'billboard',
            mapName: mapName
        });

        // 更新索引
        this._idMap.set(options.id, element);

        // 更新name索引（允许name重复）
        if (options.name) {
            if (!this._nameMap.has(options.name)) {
                this._nameMap.set(options.name, []);
            }
            this._nameMap.get(options.name).push(options.id);
        }

        // 更新mapName索引
        if (!this._mapNameMap.has(mapName)) {
            this._mapNameMap.set(mapName, []);
        }
        this._mapNameMap.get(mapName).push(options.id);

        return element;
    }

    // ==================== 工具方法 ====================
    /**
     * 生成随机mapName
     */
    _generateRandomMapName() {
        return 'map_' + Math.random().toString(36).substr(2, 9);
    }
    // ==================== 创建方法 ====================

    _createPoint(options) {
        return this._pointCollection.add({
            position: options.positions[0],
            color: options.style?.color || Cesium.Color.WHITE,
            pixelSize: options.style?.pixelSize || 10,
            outlineColor: options.style?.outlineColor || Cesium.Color.BLACK,
            outlineWidth: options.style?.outlineWidth || 1,
            id: options.id,
            properties: options.properties || {}
        });
    }

    _createPolyline(options) {
        const positions = options.positions;
        const vertexCount = positions.length;

        // 处理颜色参数
        let colors;
        if (Array.isArray(options.style?.color)) {
            // 如果传入的是颜色数组
            if (options.style.color.length >= vertexCount) {
                colors = options.style.color;
            } else {
                // 如果颜色数组长度不足，用最后一个颜色填充剩余顶点
                const lastColor = options.style.color[options.style.color.length - 1];
                colors = options.style.color.concat(
                    Array(vertexCount - options.style.color.length).fill(lastColor)
                );
                // console.warn(`Color array length (${options.style.color.length}) is less than position count (${vertexCount}). Using last color for remaining vertices.`);
            }
        } else {
            // 如果传入的是单一颜色或未指定颜色
            const color = options.style?.color || Cesium.Color.WHITE;
            colors = Array(vertexCount).fill(color); // 为每个顶点填充相同颜色
        }

        // 创建材质
        const glowPower = Math.min(1, Math.max(0, options.style?.glowPower || 0));
        const translucency = Math.min(1, Math.max(0, options.style?.translucency || 0));
        const material = new Cesium.PolylineGlowMaterialProperty({
            glowPower: glowPower,
            color: new Cesium.ColorMaterialProperty(
                colors[0].withAlpha(1 - translucency)
            )
        });

        // 创建几何实例
        const instance = new Cesium.GeometryInstance({
            geometry: new Cesium.PolylineGeometry({
                positions: positions,
                width: options.style?.width || 2,
                colors: colors,
                colorsPerVertex: true, // 启用顶点着色
                arcType: options.style?.arcType || Cesium.ArcType.GEODESIC,
                material: Cesium.Material.fromType('PolylineGlow', {
                    glowPower: options.style?.glowPower || 0,        // 发光强度 (0-1)
                    color:  options.style?.translucency || 0,  // 颜色+透明度
                    taperPower: 0.5        // 尾部锥形效果
                })
            }),
            id: options.id,
            properties: options.properties || {}
        });

        const primitive = new Cesium.Primitive({
            geometryInstances: instance,
            appearance: new Cesium.PolylineColorAppearance({
                translucent: false
            })
        });

        this._polylineCollection.add(primitive);
        return primitive;
    }

    _createPolygon(options) {
        const instance = new Cesium.GeometryInstance({
            geometry: new Cesium.PolygonGeometry({
                polygonHierarchy: new Cesium.PolygonHierarchy(options.positions, options.hole && options.hole.length > 0 ? [new Cesium.PolygonHierarchy(options.hole)] : []),
                height: options.style?.height || 0,
                extrudedHeight: options.style?.extrudedHeight || 0,
                vertexFormat: Cesium.PerInstanceColorAppearance.VERTEX_FORMAT
            }),
            id: options.id,
            attributes: {
                //可以使用Cesium.Color.fromCssColorString('#ffcc12')把十六进制颜色转换成Cesium.Color格式,withAlpha(0.5)是用来设置透明度
                color: Cesium.ColorGeometryInstanceAttribute.fromColor(
                    options.style?.color || Cesium.Color.BLUE.withAlpha(0.5)
                )
            },
            properties: options.properties || {}
        });

        const primitive = new Cesium.Primitive({
            geometryInstances: instance,
            appearance: new Cesium.PerInstanceColorAppearance({
                translucent: true,
                closed: true
            })
        });

        this._polygonCollection.add(primitive);
        return primitive;
    }

    _createBillboard(options) {
        return this._billboardCollection.add({
            position: options.position || options.positions[0],
            image: options.imageUrl,
            width: options.width,
            height: options.height,
            color: options.color || Cesium.Color.WHITE,
            scale: options.scale || 1.0,
            id: options.id,
            pixelOffset: options.pixelOffset,
            properties: options.properties || {}
        });
    }

    _createLabel(options, target) {
        const position = this._calculateLabelPosition(options, target);

        // 将中心点转换为地理坐标（包含高度）
        let cartographic = Cesium.Cartographic.fromCartesian(position);
        cartographic.height = 20; // 设置20米高度,使其超出模型而不贴地

        // 转换回Cartesian3坐标
        let centerWithHeight = Cesium.Cartesian3.fromRadians(
            cartographic.longitude,
            cartographic.latitude,
            cartographic.height
        );

        const labelOptions = {
            position: centerWithHeight,
            text: options.label?.text || options.id,
            font: options.label?.font || '14px sans-serif',
            fillColor: options.label?.fillColor || Cesium.Color.WHITE,
            outlineColor: options.label?.outlineColor || Cesium.Color.BLACK,
            outlineWidth: options.label?.outlineWidth ?? 1,
            style: options.label?.style || Cesium.LabelStyle.FILL_AND_OUTLINE,
            verticalOrigin: options.label?.verticalOrigin || Cesium.VerticalOrigin.BOTTOM,
            pixelOffset: options.label?.pixelOffset || new Cesium.Cartesian2(0, 20),
            showBackground: options.label?.showBackground ?? false,
            backgroundColor: options.label?.backgroundColor,
            backgroundPadding: options.label?.backgroundPadding,
            id: `${options.id}_label`,
            properties: options.properties || {}
        };

        const label = this._labelCollection.add(labelOptions);

        // 自动更新位置（如果目标元素有position属性）
        if (target && target.position) {
            if (Cesium.defined(target.position.getValue)) {
                // 对于ConstantProperty
                target.position.definitionChanged.addEventListener(() => {
                    label.position = target.position.getValue();
                });
            } else if (Cesium.defined(target.position.x)) {
                // 对于Cartesian3直接赋值
                label.position = target.position;
            }
        }

        return label;
    }

    _calculateLabelPosition(options, target) {
        if (options.type === 'point' || options.type === 'billboard') {
            return options.position || options.positions[0];
        }

        // 对于线和多边形，计算中心点
        if (options.positions?.length > 0) {
            const center = new Cesium.Cartesian3();
            Cesium.Cartesian3.add(
                options.positions[0],
                options.positions[options.positions.length - 1],
                center
            );
            Cesium.Cartesian3.multiplyByScalar(center, 0.5, center);
            return center;
        }

        return target?.position?.getValue() || new Cesium.Cartesian3();
    }

    // ==================== 操作方法 ====================

    /**
     * 根据ID移除元素
     */
    removeById(id) {
        const element = this._idMap.get(id);
        if (!element) return;

        const metadata = this._metadata.get(id);
        if (!metadata) return;

        // 从对应集合中移除元素
        if (metadata.type === 'billboard') {
            this._billboardCollection.remove(element.billboard);
        } else {
            this._typeMap.get(metadata.type).remove(element.primitive);
        }

        // 移除标签
        if (element.label) {
            this._labelCollection.remove(element.label);
        }

        // 清理索引
        this._idMap.delete(id);
        this._metadata.delete(id);

        // 从name索引中移除
        if (metadata.name) {
            const nameIds = this._nameMap.get(metadata.name);
            if (nameIds) {
                const index = nameIds.indexOf(id);
                if (index >= 0) {
                    nameIds.splice(index, 1);
                    if (nameIds.length === 0) {
                        this._nameMap.delete(metadata.name);
                    }
                }
            }
        }

        // 从mapName索引中移除
        if (metadata.mapName) {
            const mapNameIds = this._mapNameMap.get(metadata.mapName);
            if (mapNameIds) {
                const index = mapNameIds.indexOf(id);
                if (index >= 0) {
                    mapNameIds.splice(index, 1);
                    if (mapNameIds.length === 0) {
                        this._mapNameMap.delete(metadata.mapName);
                    }
                }
            }
        }
    }

    /**
     * 根据Name移除所有同名元素
     */
    removeByName(name) {
        const ids = this._nameMap.get(name);
        if (!ids) return;

        // 创建副本避免修改影响迭代
        [...ids].forEach(id => this.removeById(id));
    }

    /**
     * 根据ID隐藏元素
     */
    hideById(id) {
        const element = this._idMap.get(id);
        if (!element) return;

        if (element.primitive) element.primitive.show = false;
        if (element.billboard) element.billboard.show = false;
        if (element.label) element.label.show = false;
    }

    /**
     * 根据Name隐藏所有同名元素
     */
    hideByName(name) {
        const ids = this._nameMap.get(name);
        if (!ids) return;

        ids.forEach(id => {
            const element = this._idMap.get(id);
            if (element) {
                if (element.primitive) element.primitive.show = false;
                if (element.billboard) element.billboard.show = false;
                if (element.label) element.label.show = false;
            }
        });
    }

    /**
     * 根据ID显示元素
     */
    showById(id) {
        const element = this._idMap.get(id);
        if (!element) return;

        if (element.primitive) element.primitive.show = true;
        if (element.billboard) element.billboard.show = true;
        if (element.label) element.label.show = true;
    }

    /**
     * 根据Name显示所有同名元素
     */
    showByName(name) {
        const ids = this._nameMap.get(name);
        if (!ids) return;

        ids.forEach(id => {
            const element = this._idMap.get(id);
            if (element) {
                if (element.primitive) element.primitive.show = true;
                if (element.billboard) element.billboard.show = true;
                if (element.label) element.label.show = true;
            }
        });
    }

    /**
     * 根据类型隐藏所有元素
     */
    hideByType(type) {
        const collection = this._typeMap.get(type);
        if (collection) collection.show = false;

        // 隐藏对应标签
        this._metadata.forEach((meta, id) => {
            if (meta.type === type) {
                const element = this._idMap.get(id);
                if (element?.label) {
                    element.label.show = false;
                }
            }
        });
    }

    /**
     * 根据类型显示所有元素
     */
    showByType(type) {
        const collection = this._typeMap.get(type);
        if (collection) collection.show = true;

        // 显示对应标签
        this._metadata.forEach((meta, id) => {
            if (meta.type === type) {
                const element = this._idMap.get(id);
                if (element?.label) {
                    element.label.show = true;
                }
            }
        });
    }

    /**
     * 根据mapName移除所有元素
     */
    removeByMapName(mapName) {
        const ids = this._mapNameMap.get(mapName);
        if (!ids) return;

        // 创建副本避免修改影响迭代
        [...ids].forEach(id => this.removeById(id));
    }

    /**
     * 根据mapName隐藏所有元素
     */
    hideByMapName(mapName) {
        const ids = this._mapNameMap.get(mapName);
        if (!ids) return;

        ids.forEach(id => {
            const element = this._idMap.get(id);
            if (element) {
                if (element.primitive) element.primitive.show = false;
                if (element.billboard) element.billboard.show = false;
                if (element.label) element.label.show = false;
            }
        });
    }

    /**
     * 根据mapName显示所有元素
     */
    showByMapName(mapName) {
        const ids = this._mapNameMap.get(mapName);
        if (!ids) return;

        ids.forEach(id => {
            const element = this._idMap.get(id);
            if (element) {
                if (element.primitive) element.primitive.show = true;
                if (element.billboard) element.billboard.show = true;
                if (element.label) element.label.show = true;
            }
        });
    }

    /**
     * 获取指定mapName的所有元素
     */
    getByMapName(mapName) {
        const ids = this._mapNameMap.get(mapName);
        if (!ids) return [];

        return ids.map(id => this._idMap.get(id)).filter(Boolean);
    }

    // ==================== 更新方法 ====================

    /**
     * 根据id更新label标题
     */
    updateLabelText(id, text) {
        const element = this._idMap.get(id);
        if (element?.label) element.label.text = text;
    }

    /**
     * 根据id更新label样式
     */
    updateLabelStyle(id, style) {
        const element = this._idMap.get(id);
        if (!element?.label) return;
        Object.assign(element.label, style);
    }

    /**
     * 根据id更新广告牌图片
     */
    updateBillboardImage(id, imageUrl) {
        const element = this._idMap.get(id);
        if (element?.billboard) element.billboard.image = imageUrl;
    }

    /**
     * 根据实例name修改label标题
     * @param {string} name - 实例name
     * @param {string} text - 新的label文本
     */
    updateLabelTextByName(name, text) {
        const ids = this._nameMap.get(name);
        if (!ids) return;

        ids.forEach(id => {
            const element = this._idMap.get(id);
            if (element?.label) {
                element.label.text = text;
            }
        });
    }

    /**
     * 根据实例name修改label样式
     * @param {string} name - 实例name
     * @param {Object} style - 新的label样式
     * @param {Cesium.Color} [style.fillColor] - 填充颜色
     * @param {Cesium.Color} [style.outlineColor] - 轮廓颜色
     * @param {number} [style.outlineWidth] - 轮廓宽度
     * @param {Cesium.LabelStyle} [style.style] - 标签样式
     */
    updateLabelStyleByName(name, style) {
        const ids = this._nameMap.get(name);
        if (!ids) return;

        ids.forEach(id => {
            const element = this._idMap.get(id);
            if (element?.label) {
                Object.assign(element.label, style);
            }
        });
    }

    /**
     * 根据实例name修改广告牌图标
     * @param {string} name - 实例name
     * @param {string} imageUrl - 新的图片URL
     */
    updateBillboardImageByName(name, imageUrl) {
        const ids = this._nameMap.get(name);
        if (!ids) return;

        ids.forEach(id => {
            const element = this._idMap.get(id);
            if (element?.billboard) {
                element.billboard.image = imageUrl;
            }
        });
    }

    /**
     * 根据id修改指定实例的样式（支持点、线、面、广告牌）
     * @param {string} id - 实例ID
     * @param {Object} style - 样式配置对象
     */
    updateStyleById(id, style) {
        const element = this._idMap.get(id);
        if (!element) return;

        const metadata = this._metadata.get(id);
        if (!metadata) return;

        // 根据类型应用不同样式
        switch (metadata.type) {
            case 'point':
                this._updatePointStyle(element.primitive, style);
                break;
            case 'polyline':
                this._updatePolylineStyle(element.primitive, style);
                break;
            case 'polygon':
                this._updatePolygonStyle(element.primitive, style);
                break;
            case 'billboard':
                this._updateBillboardStyle(element.billboard, style);
                break;
        }

        // 如果存在label且传入了label样式，则更新label
        if (element.label && style.label) {
            Object.assign(element.label, style.label);
        }
    }

    /**
     * 根据name批量修改实例样式（支持点、线、面、广告牌）
     * @param {string} name - 实例name
     * @param {Object} style - 样式配置对象
     */
    updateStyleByName(name, style) {
        const ids = this._nameMap.get(name);
        if (!ids) return;

        ids.forEach(id => this.updateStyleById(id, style));
    }


    // ==================== 私有样式更新方法 ====================

    _updatePointStyle(point, style) {
        if (style.color) point.color = style.color;
        if (style.pixelSize) point.pixelSize = style.pixelSize;
        if (style.outlineColor) point.outlineColor = style.outlineColor;
        if (style.outlineWidth) point.outlineWidth = style.outlineWidth;
    }

    _updatePolylineStyle(polyline, style) {
        // 需要重新创建材质实例
        if (style.color || style.width || style.glowPower) {
            const material = new Cesium.PolylineGlowMaterialProperty({
                glowPower: style.glowPower ?? 0.2,
                color: new Cesium.ColorMaterialProperty(
                    (style.color || Cesium.Color.WHITE).withAlpha(style.translucency ? 1 - style.translucency : 1)
                )
            });
            polyline.material = material;
        }
        if (style.width) polyline.width = style.width;
    }

    _updatePolygonStyle(polygon, style) {
        if (style.color) {
            polygon.appearance.material = new Cesium.ColorMaterialProperty(
                style.color.withAlpha(style.translucency ? style.color.alpha * (1 - style.translucency) : style.color.alpha)
            );
        }
        if (style.height) polygon.height = style.height;
        if (style.extrudedHeight) polygon.extrudedHeight = style.extrudedHeight;
    }

    _updateBillboardStyle(billboard, style) {
        if (style.imageUrl) billboard.image = style.imageUrl;
        if (style.color) billboard.color = style.color;
        if (style.width) billboard.width = style.width;
        if (style.height) billboard.height = style.height;
        if (style.scale) billboard.scale = style.scale;
    }

    // ==================== 查询方法 ====================

    /**
     * 根据id获取单个实例
     */
    getById(id) {
        return this._idMap.get(id) || null;
    }

    /**
     * 根据name获取所有实例
     */
    getByName(name) {
        const ids = this._nameMap.get(name);
        if (!ids) return [];

        return ids.map(id => this._idMap.get(id)).filter(Boolean);
    }

    /**
     * 根据类型（point、polyline、polygon、billboard）获取所有实例
     */
    getByType(type) {
        const result = [];
        this._metadata.forEach((meta, id) => {
            if (meta.type === type) {
                const element = this._idMap.get(id);
                if (element) result.push(element);
            }
        });
        return result;
    }

    /**
     * 获取所有实例
     */
    getAll() {
        return Array.from(this._idMap.values());
    }

    // ==================== 销毁方法 ====================

    /**
     * 销毁class，提高性能
     */
    destroyManager() {
        const primitives = this._viewer.scene.primitives;
        primitives.remove(this._pointCollection);
        primitives.remove(this._polylineCollection);
        primitives.remove(this._polygonCollection);
        primitives.remove(this._billboardCollection);
        primitives.remove(this._labelCollection);

        this._idMap.clear();
        this._nameMap.clear();
        this._metadata.clear();
        this._mapNameMap.clear();
    }
}

export {
    UltimatePrimitiveManager,
    hidePrimitiveObject,
}
