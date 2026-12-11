const bubble_size = 12;
const bubble_default_opacity = 0.5;
let the_data;
const t_duration = 100;

let svg, plot, xScale, yScale;
let width, height, margin;

const min_x = 8;
const min_y = 8;

function load_data() {

    const queryString = window.location.search;
	const urlParams = new URLSearchParams(queryString);

	const user_id = urlParams.get('user_id');
    // const clazz_id = urlParams.get('clazz_id');
    // const task_id = urlParams.get('task_id');

    // http://127.0.0.1:5500/student-map/index.html?user_id=7&lang=EN

	const apiEndpoint_studentInfo = `https://search.rose.education/api/dashboard/students/${user_id}`
    const apiTask_ids = `https://search.rose.education/api/dashboard/students/${user_id}`
    

    fetch(apiTask_ids)
        .then(response => response.json())
        .then(user => {

            // Fetch tasks and additional data
            return Promise.all([
                Promise.all(
                    user.task_ids.map(taskId =>
                        fetch(`https://search.rose.education/api/analytics/stories-extraction?user_id=${user_id}&task_id=${taskId}`)
                            .then(response => response.text())
                            .then(csvData => d3.csvParse(csvData))
                    )
                ),

                fetch(apiEndpoint_studentInfo)
                    .then(response => response.json())
            ]);
        })
        .then(([tasks, studentInfo]) => {

            // console.log(tasks);
            // console.log(studentInfo);

            document.getElementById("the_student").innerHTML = studentInfo.username.split("#")[0];
            document.getElementById("n_stories").innerHTML = studentInfo.task_ids.length;

            loaded(tasks)
            load_list(tasks, '');

        })
        .catch(error => {
            console.error("Error:", error);
        });


    function loaded(data){
        console.log(data)

        const the_data = data.map((taskData, index) => {
            const rows = Array.isArray(taskData) ? taskData : [taskData];

            return {
                task_id: rows[0]?.task_id ?? index + 1,

                unique_queries: new Set(
                    rows.map(d => d.query).filter(Boolean)
                ).size,

                unique_prompts: new Set(
                    rows.map(d => d.prompt).filter(Boolean)
                ).size,

                unique_domains: new Set(
                    rows.map(d => d.domain).filter(Boolean)
                ).size
            };

        });
        console.log(the_data);

        const maxValue = d3.max(the_data, d =>
            Math.max(
                d.unique_queries,
                d.unique_prompts,
                d.unique_domains
            )
        );
        console.log(maxValue)


        // ----------------------------------

        const colors = {
            unique_queries: "#4A9FDC",
            unique_prompts: "#E99AD8",
            unique_domains: "#FF8C00"
        };

        // ----------------------------------

        const container = "#container";
        let window_w = document.getElementById("container").offsetWidth;
        window_h = document.getElementById("container").offsetHeight;
    
        margin = { top: 40, left: 10, bottom: 40, right: 20 };
        width = window_w - (margin.right + margin.right);
        height = window_h - (margin.top + margin.bottom);
    
    
        // Set the global svg variable
        svg = d3.select(container)
            .append("svg")
            .attr("width", window_w + (margin.right + margin.right))
            .attr("height", height + (margin.top + margin.bottom))
            .attr("id", "svg_main");
    
        // Set the global plot variable
        plot = svg.append("g")
            .attr("id", "plot")
            .attr("transform", "translate(" + margin.right + "," + margin.top + ")");

        // ----------------------------------
        // SCALES
        // ----------------------------------

        const xScale = d3.scaleBand()
            .domain(the_data.map(d => d.task_id))
            .range([0, width])
            .paddingInner(0.35)
            .paddingOuter(0.05);

        const yScale = d3.scaleLinear()
            .domain([0, maxValue])
            .range([height, 0]);

        // ----------------------------------
        // GRID
        // ----------------------------------

        plot.append("g")
            .attr("class", "grid")
            .call(
                d3.axisLeft(yScale)
                    .tickValues(d3.range(0, maxValue))
                    .tickSize(-width)
                    .tickFormat("")
            )
            .call(g => g.select(".domain").remove());

        // ----------------------------------
        // Y AXIS LINE
        // ----------------------------------

        plot.append("line")
            .attr("class", "axis-line")
            .attr("x1", 0)
            .attr("x2", 0)
            .attr("y1", 0)
            .attr("y2", innerHeight);

        // ----------------------------------
        // SERIES CONFIGURATION
        // ----------------------------------

        const series = [
            {
                key: "unique_queries",
                label: "unique queries",
                color: colors.unique_queries
            },
            {
                key: "unique_prompts",
                label: "unique prompts",
                color: colors.unique_prompts
            },
            {
                key: "unique_domains",
                label: "unique domains",
                color: colors.unique_domains
            }
        ];

        // ----------------------------------
        // BAR CONFIGURATION
        // ----------------------------------

        const barWidth = 18;
        const circleRadius = (barWidth/2) * 1.2;
        const barSpacing = 16;

        const numBars = series.length;
        const totalBarWidth = (numBars - 1) * barSpacing + barWidth;
        const groupOffset = (xScale.bandwidth() - totalBarWidth) / 2;



        // ----------------------------------
        // DRAW BARS AND CIRCLES
        // ----------------------------------

        the_data.forEach((d,i) => {

            const index = i;

            const group = plot.append("g")
                .attr(
                    "transform",
                    `translate(${xScale(d.task_id) + groupOffset}, 0)`
                );

            // Group labels
            group.append("text")
                .attr("class", "group-label")
                .attr("transform", (d) =>
                    `translate(${barWidth / 2}, ${height + 25})`
                )
                .attr("x", 10)
                .attr("y", 0)
                .text((d) =>
                    (index + 1) + "."
                );

            series.forEach((s, i) => {

                const value = d[s.key];

                const subgroup = group.append("g")
                    .attr("class", s.label.replace(" ", "_"))

                const x = i * barSpacing;

                // Bar background
                subgroup.append("rect")
                    
                    .attr("x", x - barWidth / 2)
                    .attr("y", yScale(value - 1))
                    .attr("width", barWidth)
                    .attr("height", yScale(0) - yScale(value - 1))
                    .attr("fill", s.color)
                    .attr("opacity", 0.45);

                // Circles
                subgroup.selectAll(`.dot-${s.key}-${d.task_id}`)
                    .data(d3.range(value))
                    .enter()
                    .append("circle")
                    .attr("cx", x)
                    .attr("cy", v => yScale(v))
                    .attr("r", circleRadius)
                    .attr("fill", s.color);

            });


        });

        // ----------------------------------
        // LEGEND
        // ----------------------------------

        const legend = plot.append("g")
            .attr("class", "legend")
            .attr("transform", "translate(50, 0)");

        const legendData = [
            {
                label: "unique queries",
                color: colors.unique_queries
            },
            {
                label: "unique prompts",
                color: colors.unique_prompts
            },
            {
                label: "unique domains",
                color: colors.unique_domains
            }
        ];

        const labelSpacing = width / 3.5;

        const legendItems = legend.selectAll(".legend-item")
            .data(legendData)
            .enter()
            .append("g")
            .attr("class", "legend-item")
            .attr("transform", (d, i) =>
                `translate(${i * labelSpacing}, 0)`
            );

        legendItems.append("circle")
            .attr("r", circleRadius)
            .attr("fill", d => d.color);

        legendItems.append("text")
            .attr("class", "legend-label")
            .attr("font-size","0.8rem")
            .attr("x", 15)
            .attr("y", 5)
            .text(d => d.label);

    }
}
load_data()

function load_list(data){
    console.log(data)

    const container = document.getElementById("student_list");
    let items = ''

    data.forEach((item, index) => {

        items += `
            <li class="student_item" id="">
                ...
            </li>
        `

    })


    container.innerHTML = items
            
}
