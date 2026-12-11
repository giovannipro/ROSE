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

        // compute totals
        for (let item of data){ 
            console.log(item)

            // const unique_queries = [...new Set(
            //     item
            //         .filter(d => checkAction(d.action)[0] == "search")
            //         .map(d => d.query.trim())
            //         .filter(q => q !== "")
            // )];
            // // console.log(unique_queries)

            // const unique_prompts = [...new Set(
            //     item
            //         .filter(d => checkAction(d.action)[0] == "page" && d.page_type == "CHATBOT") //  )
            //         .map(d => d.query.trim().toLowerCase())
            //         // .filter(q => q !== "")
            // )];
            // console.log(unique_prompts)

            // const unique_domains = [...new Set(
            //     item
            //         .filter(d => checkAction(d.action)[0] == "page") //  && d.page_type == "CHATBOT")
            //         .map(d => d.query.trim().toLowerCase())
            //         .filter(q => q !== "")
            // )];
            // console.log(unique_domains)
        } 
    }
}
load_data()

function load_list(data, sort){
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
