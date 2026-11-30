import {Router} from 'express';

const router = Router();

let tasks=[{
    id:1,
    title:"Study JS",
    description:"",
    status:"pending",
    owner:"John Doe"
},{
    id:2,
    title:"Create frontend modules",
    description:"",
    status:"pending",
    owner:"Vikram"
},{
    id:3,
    title:"Create backend modules",
    description:"",
    status:"pending",
    owner:"Ram"
}
]

router.get('/', (req, res) => {
    res.json(tasks);
});

router.get('/:id', (req, res) => {
    const id = req.params.id;
    const task = tasks.find(task => task.id == id);
    if(!task){
        return res.status(404).json({
            message:"Task not found"
        });
    }
    res.json(task);
});

router.delete('/:id', (req, res) => {
    const id = Number(req.params.id);
    const taskExists = tasks.find(el => el.id === id);
    if (!taskExists) {
        return res.status(404).json({
            message: "Task not found"
        });
    }
    const updatedTasks=tasks.filter((el)=>{
        return el.id!=req.params.id
    })
    tasks=updatedTasks
    res.json({
    message:"Task deleted successfully",
    tasks:tasks
   })
});

router.post('/', (req, res) => {
    const {title,description,status,owner}=req.body
    tasks=[...tasks, {
        id: tasks.length + 1,
        title: title,
        description: description,
        status: req.body.status || "todo",
        owner: owner
}];
    res.json(tasks);
});


router.put('/:id', (req, res) => {
    const{title,description,status,owner}=req.body
    let updatedTasks={}
    tasks=tasks.map((el)=>{
        if(el.id==req.params.id){
            updatedTasks={
                id:el.id,
                title:title,
                description:description,
                status:status,
                owner:owner
            }
            return updatedTasks
        }else{
            return el
        }
    })
    res.json({
        message:"Task updated successfully",
        updatedTasks:updatedTasks
    })
});



export default router;