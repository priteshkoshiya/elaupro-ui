import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import { useSelector } from "react-redux";
import { getAllActuatorsAPI, getActuatorPngAPI, getExtensionPngAPI } from "../../api/schematics-api";
import T from "../../libs/translate/Component";
import { useSchematicImages, SchematicImageProvider } from './SchematicImageContext';

const ActuatorCard = ({ actuator, isActive, onClick, buildingId, projectId }) => {
    const [imageUrl, setImageUrl] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { getImage, addImage } = useSchematicImages();

    const fetchImage = async () => {
        if (!actuator._id || !buildingId || !projectId) {
            console.error("Missing required IDs for image fetch:", { actuatorId: actuator._id, buildingId, projectId });
            setImageUrl("");
            return;
        }

        const cacheKey = actuator.isExtension 
            ? `extension-${actuator.parentActuator}-${actuator.extensionIndex}`
            : actuator._id;
            
        const cachedUrl = getImage(buildingId, cacheKey);
        if (cachedUrl) {
            setImageUrl(cachedUrl);
            return;
        }

        setLoading(true);
        try {
            let response;
            if (actuator.isExtension) {

                response = await getExtensionPngAPI(
                    projectId,
                    actuator.parentActuator.panel_id,
                    buildingId,
                    actuator.parentActuator,
                    actuator.extensionIndex
                );
            } else {
                response = await getActuatorPngAPI(
                    projectId, 
                    buildingId, 
                    actuator._id
                );
            }
            
            if (!response.ok) {
                throw new Error(`Failed to fetch image: ${response.status} ${response.statusText}`);
            }
            
            const blob = await response.blob();
            const objectUrl = URL.createObjectURL(blob);
            
            addImage(buildingId, cacheKey, objectUrl);
            
            setImageUrl(objectUrl);
            setError(null);
        } catch (imgError) {
            console.error("Error fetching image:", imgError);
            setError(imgError.message || "Failed to load image");
            setImageUrl("");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isActive) {
            fetchImage();
        }
    }, [isActive, actuator._id, buildingId, projectId]);

    const totalSize = (actuator.referenceFormatted?.size || 0) + (actuator.extSize || 0);

    const renderImageContent = () => {
        if (error) return <p className="text-danger">{error}</p>;
        
        return (
            <div style={{ 
                width: "80%",
                maxWidth: "640px",
                position: "relative",
                margin: "0 auto"
            }}>
                {loading && (
                    <div 
                        style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            backgroundColor: "rgba(255, 255, 255, 0.7)",
                            zIndex: 2
                        }}
                    >
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                )}
                
                {imageUrl && (
                    <img
                        src={imageUrl}
                        alt={actuator.name || "Schematic"}
                        style={{
                            width: "100%", 
                            height: "auto",
                            display: "block",
                            maxWidth: "100%",
                            opacity: loading ? 0.3 : 1,
                            transition: "opacity 0.3s ease"
                        }}
                        onError={(e) => {
                            console.error("Image failed to load");
                            setError("Failed to load image");
                            e.target.style.display = "none";
                        }}
                    />
                )}
            </div>
        );
    };

    return (
        <div className={`cl-collapse mb-4 ${isActive ? "active" : ""}`}>
            <div
                className="cl-collp-head row g-0"
                data-bs-toggle="collapse"
                data-bs-target={`#actuator-collapse-${actuator._id}`}
                aria-expanded={isActive ? "true" : "false"}
                onClick={() => onClick(actuator)}
            >
                <div className="col">
                    <div className="row align-items-center">
                        <div className="col">
                            <h4 className="fw-bold txt-color-dark-1">{actuator.name}</h4>
                        </div>
                        <div className="col-auto">
                            <h5 className="fw-medium txt-color-dark-4">
                                    <>Ref: {actuator.reference || "N/A"} / Size: {totalSize || actuator.size || 0} U</>
                            </h5>
                        </div>
                    </div>
                </div>
                <div className="col-auto ps-4">
                    <img src="/assets/images/icons/collp-arrow-up.svg" className="cl-collp-arrow" alt="Collapse arrow" />
                </div>
            </div>
            <div className={`collapse ${isActive ? "show" : ""}`} id={`actuator-collapse-${actuator._id}`} style={{ padding: 0, margin: 0 }}>
                <div className="cl-collp-body hr-top" style={{ padding: 0, margin: 0 }}>
                    <div
                        className="image-container"
                        style={{
                            width: "80%",
                            margin: "auto",
                            overflow: "hidden",
                            display: "flex",
                            justifyContent: "center",
                        }}
                    >
                        {renderImageContent()}
                    </div>
                </div>
            </div>
        </div>
    );
};

const Schematics = () => {
    return (
        <SchematicImageProvider>
            <SchematicsContent />
        </SchematicImageProvider>
    );
};

const SchematicsContent = () => {
    const { project_id = "", building_id = "", panel_id = "" } = useParams();
    const { buildings = [], projects = [] } = useSelector((state) => state);

    const [panels, setPanels] = useState([]);
    const [actuators, setActuators] = useState([]);
    const [selectedActuator, setSelectedActuator] = useState(null);
    const [activePanel, setActivePanel] = useState(null);
    const [allDevices, setAllDevices] = useState([]);

    const project = useMemo(
        () => projects.find((p) => p._id === project_id),
        [projects, project_id]
    );

    const building = useMemo(
        () => buildings.find((b) => b._id === building_id),
        [buildings, building_id]
    );

    useEffect(() => {
        if (building) {
            setPanels(building.panels || []);
        } else {
            setPanels([]);
        }
    }, [building]);

    useEffect(() => {
        const fetchActuators = async () => {
            try {
                const response = await getAllActuatorsAPI(project_id, building_id);
                if (response?.success && Array.isArray(response.actuators)) {
                    setActuators(response.actuators);
                    
                    const devices = [];
                    response.actuators.forEach(actuator => {
                        devices.push(actuator);
                        
                        if (actuator.extensions && actuator.extensions.length > 0) {
                            actuator.extensions.forEach(extension => {
                                devices.push({
                                    ...extension,
                                    _id: extension._id || `ext-${actuator._id}-${Math.random().toString(36).substring(2, 10)}`,
                                    parentActuator: actuator._id,
                                    isExtension: true,
                                    name: extension.name
                                });
                            });
                        }
                    });
                    
                    setAllDevices(devices);
                } else {
                    console.error("Error or invalid response format:", response);
                    setActuators([]);
                    setAllDevices([]);
                }
            } catch (error) {
                console.error("Error fetching actuators:", error);
                setActuators([]);
                setAllDevices([]);
            }
        };

        fetchActuators();
    }, [project_id, building_id, activePanel]);

    useEffect(() => {
        if (panel_id && !activePanel) {
            setActivePanel(panel_id);
        } else if (panels.length > 0 && !activePanel) {
            setActivePanel(panels[0]._id);
        }
    }, [panel_id, panels, activePanel]);

    const handleActuatorSelect = (actuator) => setSelectedActuator(actuator);

    return (
        <section className="sec-main sec-default">
            <div className="row align-items-center mb-4">
                <div className="col d-flex align-items-center">
                    <h3 className="fw-black">
                        <T s="Electrical Schematics" />
                    </h3>
                </div>
            </div>
            <div className="row">
                <div className="col-md-8">
                    {allDevices.map((device) => (
                        <ActuatorCard
                            key={device._id}
                            actuator={device}
                            isActive={selectedActuator?._id === device._id}
                            onClick={handleActuatorSelect}
                            buildingId={building_id}
                            projectId={project_id}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Schematics;