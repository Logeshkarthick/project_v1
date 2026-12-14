"use client";

import React, { useEffect, useRef, useState } from "react";



export interface MultiSelectOption {

  id: string;

  label: string;

}



interface MultiSelectInputProps {

  label: string;

  options: MultiSelectOption[];

  selectedIds: string[];

  onChange: (ids: string[]) => void;

  required?: boolean;

  disabled?: boolean;

  placeholder?: string;

}



const MultiSelectInput = ({

  label,

  options,

  selectedIds,

  onChange,

  required = false,

  disabled = false,

  placeholder = "Select",

}: MultiSelectInputProps) => {

  const [open, setOpen] = useState(false);

  const [search, setSearch] = useState("");

  const wrapperRef = useRef<HTMLDivElement>(null);



  useEffect(() => {

    const handleClickOutside = (event: MouseEvent) => {

      if (

        wrapperRef.current &&

        !wrapperRef.current.contains(event.target as Node)

      ) {

        setOpen(false);

      }

    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);

  }, []);



  const toggleSelection = (id: string) => {

    if (selectedIds.includes(id)) {

      onChange(selectedIds.filter((x) => x !== id));

    } else {

      onChange([...selectedIds, id]);

    }

  };



  const selectAll = () => {

    onChange(options.map((o) => o.id));

  };



  const deselectAll = () => {

    onChange([]);

  };



  const filteredOptions = options.filter(

    (o) =>

      o.label.toLowerCase().includes(search.toLowerCase()) ||

      o.id.toLowerCase().includes(search.toLowerCase())

  );



  const displayValue =

    selectedIds.length === 0

      ? placeholder

      : `${selectedIds.length} selected`;




  return (

    <div ref={wrapperRef}>

      <label className="block text-sm text-black font-bold mb-1">

        {label}

        {required && <span className="text-red-500 ml-1">*</span>}

      </label>



      <div className="relative w-full">

        {/* Trigger */}

        <button

          type="button"

          disabled={disabled}

          onClick={() => !disabled && setOpen(!open)}

          className="w-full border rounded px-3 py-2 text-sm bg-white text-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500 flex justify-between items-center hover:cursor-pointer disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
        >

          <span>{displayValue}</span>

          <svg

            className={`w-4 h-4 text-black transform transition-transform ${open ? "rotate-180" : "rotate-0"

              }`}

            fill="none"

            stroke="currentColor"

            viewBox="0 0 24 24"

          >

            <path

              strokeLinecap="round"

              strokeLinejoin="round"

              strokeWidth={2}

              d="M19 9l-7 7-7-7"

            />

          </svg>

        </button>



        {/* Dropdown */}

        {open && (

          <div className="absolute z-10 mt-1 w-full border rounded bg-white shadow-md">

            {/* Search */}

            <div className="p-2 border-b">

              <input

                value={search}

                onChange={(e) => setSearch(e.target.value)}

                placeholder="Search..."

                className="w-full text-black border rounded px-2 py-1 text-sm 

                           focus:outline-none focus:ring-1 focus:ring-gray-400"

              />

            </div>



            {/* Select all */}

            <div className="flex justify-between px-3 py-2 text-sm border-b">

              <button

                type="button"

                onClick={selectAll}

                className="text-black hover:underline hover:text-[#0077b6] hover:cursor-pointer"

              >

                Select all

              </button>

              <button

                type="button"

                onClick={deselectAll}

                className="text-black hover:underline hover:text-[#0077b6] hover:cursor-pointer"

              >

                Deselect all

              </button>

            </div>



            {/* Options */}

            <ul className="max-h-48 overflow-y-auto scrollbar-hidden">

              {filteredOptions.map((opt) => (

                <li

                  key={opt.id}

                  className="flex items-center gap-2 px-3 py-2 text-sm 

                             text-black hover:bg-[#0077b6] hover:text-white cursor-pointer"

                  onClick={() => toggleSelection(opt.id)}

                >

                  <input

                    type="checkbox"

                    checked={selectedIds.includes(opt.id)}

                    readOnly

                  />

                  <span>{opt.label}</span>

                </li>

              ))}



              {filteredOptions.length === 0 && (

                <li className="px-3 py-2 text-sm text-gray-500">

                  No results found

                </li>

              )}

            </ul>

          </div>

        )}

      </div>

    </div>

  );

};



export default MultiSelectInput; 