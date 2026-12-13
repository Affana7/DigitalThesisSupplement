
window.addEventListener("load", () => {

    const frames = Array.from(
        document.querySelectorAll(".ray-frame")
    );

    const checkbox = document.getElementById("raySync");

    if (frames.length !== 2 || !checkbox) {
        console.error("Ray sync: Required elements not found.");
        return;
    }

    // Get Plotly graph elements.
    const graphs = frames.map(frame =>
        frame.contentDocument.querySelector(".js-plotly-plot")
    );

    const plotly = frames.map(frame =>
        frame.contentWindow.Plotly
    );

    if (graphs.some((graph, i) => !graph || !plotly[i])) {
        console.error("Ray sync: Plotly graphs not ready.");
        return;
    }

    // Get the internal 3D scene objects.
    const scenes = graphs.map(graph => {
        const sceneId = graph._fullLayout._subplots.gl3d[0];

        return graph._fullLayout[sceneId]._scene;
    });

    if (scenes.some(scene => !scene || !scene.getCamera)) {
        console.error("Ray sync: 3D scene objects not found.");
        return;
    }

    // Prevent synchronization feedback loops.
    const applying = [false, false];

    // Store the latest camera waiting to be synchronized.
    const pending = [null, null];

    // Prevent overlapping Plotly updates.
    const running = [false, false];


    // Synchronize camera to the opposite graph.
    async function updateCamera(targetIndex) {

        if (running[targetIndex]) return;

        running[targetIndex] = true;

        while (pending[targetIndex]) {

            const camera = pending[targetIndex];

            pending[targetIndex] = null;

            applying[targetIndex] = true;

            try {

                await plotly[targetIndex].relayout(
                    graphs[targetIndex],
                    {
                        "scene.camera": camera
                    }
                );

            } catch (error) {

                console.error("Ray sync error:", error);

            } finally {

                applying[targetIndex] = false;

            }
        }

        running[targetIndex] = false;
    }


    // Queue a camera update.
    function syncCamera(sourceIndex, camera) {

        if (!checkbox.checked || applying[sourceIndex]) {
            return;
        }

        const targetIndex = 1 - sourceIndex;

        pending[targetIndex] = JSON.parse(
            JSON.stringify(camera)
        );

        updateCamera(targetIndex);
    }


    // Listen for camera changes on both plots.
    graphs.forEach((sourceGraph, sourceIndex) => {

        // 1. Continuous rotation.
        sourceGraph.on("plotly_relayouting", eventData => {

            const camera = eventData["scene.camera"];

            if (!camera) return;

            syncCamera(sourceIndex, camera);

        });


        // 2. Live mouse-wheel zoom.
        // This listener runs after Plotly's internal camera
        // wheel handler on the same container.

        scenes[sourceIndex].container.addEventListener(
            "wheel",
            () => {

                if (!checkbox.checked || applying[sourceIndex]) {
                    return;
                }

                // Read the actual, updated 3D camera.
                const camera = scenes[sourceIndex].getCamera();

                syncCamera(sourceIndex, camera);

            },
            { passive: true }
        );

    });


    console.log("Ray synchronization initialized.");

});
