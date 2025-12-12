import React, {useEffect, useState} from "react";
import ReactSelect from "react-select";
import "./select-wrapper.scss"
const SelectWrapper = (props) => {
    const { isMulti, value, initData, options } = props;
    const [data, setData] = useState([]);
    const onDelete = val=>{
        let res = data.filter(f=>f.value!==val).map(m=>m.value);

        if(props.onChange){
            props.onChange(res);
        }
        setData(res);

    }
    const onChange = val=>{
        let res = null;
        setData(val);
        if(val&&props.onChange){
            res = isMulti?val.map(m=>m.value):val.value;
            props.onChange(res);
        }
    }
    useEffect(()=>{
        if(initData){
            let res = null;
            if(isMulti){
                res = options.filter(f=>initData.includes(f.value))
            }else{
                res = options.find(f=>f.value===initData,{});
            }
            setData(res);
        }
    },[initData,options])
    return (
        <div>
            <ReactSelect {...props} controlShouldRenderValue={!isMulti} onChange={onChange} value={data} styles={{zIndex:1000}}/>
            {isMulti && data &&
                <div className="d-flex flex-wrap align-items-center selected-tags mt-2">
                    {
                        data.map(val => (
                            <div className="cl-tag me-2 mb-1" key={val.value}>
                                {val.label} <a className="del-tag" style={{cursor:'pointer'}} onClick={e=>onDelete(val.value)}></a>
                            </div>))
                    }
                </div>
            }
        </div>
    )
}
export default SelectWrapper;