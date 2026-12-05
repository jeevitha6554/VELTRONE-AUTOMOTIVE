
/* ============================================
   AURELION MOTORS
   BLACK METALLIC + GOLDEN REFLECTIONS
   FAST CAR ROTATION
   THREE.JS + GSAP
============================================ */

const canvas = document.querySelector("#carCanvas");
const hero = document.querySelector(".hero");

// ============================================
// HERO SETUP
// ============================================

if (!canvas || !hero) {

    console.error("Hero section or canvas not found!");

} else {

    hero.style.position = "relative";
    hero.style.overflow = "hidden";
    hero.style.background = "#050505";

    Object.assign(canvas.style, {
        position: "absolute",
        inset: "0",
        width: "100%",
        height: "100%",
        display: "block",
        zIndex: "1"
    });

    const heroContent = hero.querySelector(".hero-content");
    const heroFooter = hero.querySelector(".hero-footer");

    if (heroContent) {
        heroContent.style.position = "relative";
        heroContent.style.zIndex = "3";
    }

    if (heroFooter) {
        heroFooter.style.position = "absolute";
        heroFooter.style.bottom = "25px";
        heroFooter.style.left = "0";
        heroFooter.style.width = "100%";
        heroFooter.style.zIndex = "3";
    }

    // ========================================
    // THREE.JS SCENE
    // ========================================

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        38,
        hero.clientWidth / hero.clientHeight,
        0.1,
        1000
    );

    camera.position.set(0, 2, 9);
    camera.lookAt(0, 0.3, 0);

    // ========================================
    // RENDERER
    // ========================================

    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
    });

    renderer.setSize(
        hero.clientWidth,
        hero.clientHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.9;

    // ========================================
    // LUXURY LIGHTING
    // ========================================

    const ambientLight = new THREE.AmbientLight(
        0xffffff,
        0.8
    );

    scene.add(ambientLight);

    // Main white studio light
    const mainLight = new THREE.DirectionalLight(
        0xffffff,
        1.8
    );

    mainLight.position.set(5, 7, 6);
    mainLight.castShadow = true;

    scene.add(mainLight);

    // Golden reflection
    const goldLight = new THREE.PointLight(
        0xffbd65,
        18,
        18
    );

    goldLight.position.set(-5, 3, 4);

    scene.add(goldLight);

    // Side golden reflection
    const sideGold = new THREE.PointLight(
        0xd69a42,
        12,
        15
    );

    sideGold.position.set(5, 2, -3);

    scene.add(sideGold);

    // Cool back light
    const backLight = new THREE.DirectionalLight(
        0x8baaff,
        1.2
    );

    backLight.position.set(-4, 3, -5);

    scene.add(backLight);

    // ========================================
    // LOAD 3D CAR
    // ========================================

    const loader = new THREE.GLTFLoader();

    let car = null;
    let carBaseY = 0;
    let carScale = 1;

    loader.load(

        "./models/car.glb",

        function (gltf) {

            car = gltf.scene;

            // Center model
            const box = new THREE.Box3().setFromObject(car);

            const size = box.getSize(
                new THREE.Vector3()
            );

            const center = box.getCenter(
                new THREE.Vector3()
            );

            car.position.sub(center);

            // Model scale
            const maxSize = Math.max(
                size.x,
                size.y,
                size.z
            );

            carScale = 5 / maxSize;

            car.scale.setScalar(carScale);

            // =================================
            // BLACK METALLIC MATERIAL
            // =================================

            car.traverse(function (child) {

                if (!child.isMesh) return;

                child.castShadow = true;
                child.receiveShadow = true;

                const materials = Array.isArray(child.material)
                    ? child.material
                    : [child.material];

                materials.forEach(function (mat) {

                    if (!mat.color) return;

                    const color = mat.color;

                    const brightness =
                        0.2126 * color.r +
                        0.7152 * color.g +
                        0.0722 * color.b;

                    if (brightness > 0.45) {
                        color.set(0x17191d);
                    }

                    if (
                        mat.isMeshStandardMaterial ||
                        mat.isMeshPhysicalMaterial
                    ) {

                        mat.metalness = 0.8;
                        mat.roughness = 0.23;
                        mat.needsUpdate = true;

                    }

                });

            });

            // Ground positioning
            const finalBox = new THREE.Box3().setFromObject(car);

            car.position.y -= finalBox.min.y + 0.45;

            carBaseY = car.position.y;

            // Initial position - right side
            car.position.x = 1.5;
            car.position.z = -2.5;

            car.rotation.y = 0.35;

            scene.add(car);

            // =================================
            // CINEMATIC ENTRANCE
            // =================================

            gsap.fromTo(
                car.position,
                {
                    y: carBaseY - 1.1,
                    z: -2.5
                },
                {
                    y: carBaseY,
                    z: 0,
                    duration: 2.5,
                    ease: "power3.out"
                }
            );

            // Zoom animation
            gsap.fromTo(
                car.scale,
                {
                    x: carScale * 0.75,
                    y: carScale * 0.75,
                    z: carScale * 0.75
                },
                {
                    x: carScale,
                    y: carScale,
                    z: carScale,
                    duration: 3,
                    ease: "power2.out"
                }
            );

            console.log(
                "AURELION 3D CAR LOADED SUCCESSFULLY!"
            );

        },

        function (xhr) {

            if (xhr.total) {

                const progress = Math.round(
                    xhr.loaded / xhr.total * 100
                );

                console.log("CAR LOADING: " + progress + "%");

            }

        },

        function (error) {

            console.error(
                "GLB MODEL ERROR:",
                error
            );

        }

    );

    // ========================================
    // FAST MOUSE ROTATION
    // ========================================

    let mouseX = 0;
    let mouseY = 0;

    let targetRotationY = 0.35;
    let targetRotationX = 0;

    window.addEventListener("mousemove", function (event) {

        mouseX =
            (event.clientX / window.innerWidth - 0.5);

        mouseY =
            (event.clientY / window.innerHeight - 0.5);

        // Increased rotation sensitivity
        targetRotationY = 0.35 + mouseX * 0.8;

        targetRotationX = -mouseY * 0.15;

    });

    // ========================================
    // ANIMATION LOOP
    // ========================================

    const clock = new THREE.Clock();

    function animate() {

        requestAnimationFrame(animate);

        const elapsed = clock.getElapsedTime();

        if (car) {

            // Gentle floating
            car.position.y =
                carBaseY + Math.sin(elapsed * 1.1) * 0.018;

            // FAST SMOOTH ROTATION
            car.rotation.y +=
                (targetRotationY - car.rotation.y) * 0.12;

            car.rotation.x +=
                (targetRotationX - car.rotation.x) * 0.12;

        }

        renderer.render(scene, camera);

    }

    animate();

    // ========================================
    // RESPONSIVE RESIZE
    // ========================================

    window.addEventListener("resize", function () {

        const width = hero.clientWidth;
        const height = hero.clientHeight;

        if (!width || !height) return;

        camera.aspect = width / height;

        camera.updateProjectionMatrix();

        renderer.setSize(width, height);

        renderer.setPixelRatio(
            Math.min(window.devicePixelRatio, 2)
        );

    });

}

// ============================================
// CONTACT FORM
// ============================================

const contactForm = document.querySelector("#contactForm");

if (contactForm) {

    contactForm.addEventListener("submit", function (event) {

        event.preventDefault();

        alert(
            "Thank you for choosing AURELION MOTORS!"
        );

        contactForm.reset();

    });

}
