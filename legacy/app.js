document.addEventListener('DOMContentLoaded', () => {
    // SVG Gradients
    const svgDefs = `
    <svg width="0" height="0" style="position:absolute;z-index:-1;">
      <defs>
        <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(235, 209, 134, 0.4)" />
          <stop offset="100%" stop-color="rgba(235, 209, 134, 0)" />
        </linearGradient>
        <linearGradient id="redGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(244, 63, 94, 0.4)" />
          <stop offset="100%" stop-color="rgba(244, 63, 94, 0)" />
        </linearGradient>
        <linearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(34, 197, 94, 0.4)" />
          <stop offset="100%" stop-color="rgba(34, 197, 94, 0)" />
        </linearGradient>
      </defs>
    </svg>
  `;
    document.body.insertAdjacentHTML('afterbegin', svgDefs);

    function createSparkline(containerId, data, colorClass, gradientFill) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const width = container.clientWidth;
        const height = container.clientHeight;

        const minX = 0;
        const maxX = data.length - 1;
        const minY = Math.min(...data) - 5;
        const maxY = Math.max(...data) + 5;

        const scaleX = width / maxX;
        const scaleY = height / (maxY - minY);

        // Generate path points
        const points = data.map((val, i) => {
            const x = i * scaleX;
            const y = height - (val - minY) * scaleY;
            return `${x},${y}`;
        });

        // Generate curved path (simplified curve)
        let d = `M${points[0]}`;
        for (let i = 1; i < data.length - 1; i++) {
            const p1 = points[i].split(',').map(Number);
            const p2 = points[i + 1].split(',').map(Number);
            const cx = (p1[0] + p2[0]) / 2;
            d += ` Q ${p1[0]} ${p1[1]} ${cx} ${(p1[1] + p2[1]) / 2}`;
        }
        const lastP = points[data.length - 1].split(',').map(Number);
        d += ` T ${lastP[0]} ${lastP[1]}`;

        const fillD = `${d} L ${width} ${height} L 0 ${height} Z`;

        const svg = `
      <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
        <path d="${fillD}" class="${gradientFill}" opacity="0">
          <animate attributeName="opacity" values="0;1" dur="1s" begin="0.5s" fill="freeze" />
        </path>
        <path d="${d}" class="str-path ${colorClass}" />
        <circle cx="${lastP[0]}" cy="${lastP[1]}" r="3" fill="var(--${colorClass.replace('glow-', '')})" opacity="0">
           <animate attributeName="opacity" values="0;1" dur="0.2s" begin="2.5s" fill="freeze" />
        </circle>
      </svg>
    `;

        container.innerHTML = svg;
    }

    const data1 = [20, 25, 23, 30, 45, 40, 50, 60, 55, 70, 80, 85, 82, 92]; // Up
    const data2 = [85, 80, 75, 82, 70, 65, 50, 40, 45, 30, 20, 15]; // Down
    const data3 = [40, 45, 42, 50, 55, 52, 60, 65, 62, 70, 72, 78]; // Up steady

    // Initial draw
    setTimeout(() => {
        createSparkline('chart-icu', data1, 'glow-gold', 'fill-gold');
        createSparkline('chart-erm', data2, 'glow-red', 'fill-red');
        createSparkline('chart-ped', data3, 'glow-green', 'fill-green');
        generateWorldMap();
    }, 100);

    // Redraw on resize
    window.addEventListener('resize', () => {
        createSparkline('chart-icu', data1, 'glow-gold', 'fill-gold');
        createSparkline('chart-erm', data2, 'glow-red', 'fill-red');
        createSparkline('chart-ped', data3, 'glow-green', 'fill-green');
    });

    // World Map Generation using dots
    function generateWorldMap() {
        const mapEl = document.getElementById('world-map');
        if (!mapEl) return;
        mapEl.innerHTML = '';

        // Abstract dotted map
        const width = mapEl.clientWidth;
        const height = mapEl.clientHeight;

        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
        svg.style.width = '100%';
        svg.style.height = '100%';

        const mapPattern = [
            "          ......                ",
            "     .................          ",
            "  ........................      ",
            " ....        ...........        ",
            "...           ........          ",
            " .             ......           ",
            "               ....             ",
            "                ..              "
        ];

        const numCols = mapPattern[0].length;
        const numRows = mapPattern.length;

        const stepX = width / numCols;
        const stepY = height / numRows;

        let delay = 0;

        for (let i = 0; i < numRows; i++) {
            for (let j = 0; j < numCols; j++) {
                if (mapPattern[i][j] === '.') {
                    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");

                    // Add some randomness
                    const rx = (j * stepX) + (Math.random() * stepX - stepX / 2);
                    const ry = (i * stepY) + (Math.random() * stepY - stepY / 2);

                    circle.setAttribute("cx", rx + stepX / 2);
                    circle.setAttribute("cy", ry + stepY / 2);
                    circle.setAttribute("r", 1.5 + Math.random() * 1.5);

                    // 20% chance of being an active, brighter node
                    const isActive = Math.random() > 0.8;
                    circle.setAttribute("fill", isActive ? "var(--gold)" : "rgba(255,255,255,0.1)");

                    // Animation
                    circle.style.opacity = '0';
                    circle.style.transform = 'scale(0)';
                    circle.style.transformOrigin = `${rx + stepX / 2}px ${ry + stepY / 2}px`;
                    circle.style.transition = `all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) ${delay}s`;

                    setTimeout(() => {
                        circle.style.opacity = isActive ? '0.8' : '0.3';
                        circle.style.transform = 'scale(1)';
                        if (isActive) {
                            circle.animate([
                                { opacity: 0.8, r: 1.5 },
                                { opacity: 0.2, r: 3 },
                                { opacity: 0.8, r: 1.5 }
                            ], { duration: 3000 + Math.random() * 2000, iterations: Infinity });
                        }
                    }, 100);

                    delay += 0.01;

                    svg.appendChild(circle);
                }
            }
        }

        mapEl.appendChild(svg);
    }
});
