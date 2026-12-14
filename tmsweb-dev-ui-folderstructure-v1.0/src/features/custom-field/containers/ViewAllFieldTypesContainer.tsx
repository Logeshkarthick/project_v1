"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fieldTypeService } from "@/features/custom-field/services/fieldTypeService";
import ViewAllFieldTypesComponent from "../components/ViewAllFieldTypesComponent";

const ViewAllFieldTypesContainer = () => {
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [count, setCount] = useState<number>(0);

  useEffect(() => {
    const loadFieldTypeCounts = async () => {
      try {
        const data = await fieldTypeService.getFieldTypeCounts();
        setCount(data.fieldTypeCount);
      } catch (err) {
        console.error("Failed to load field type counts", err);
      } finally {
        setLoading(false);
      }
    };

    loadFieldTypeCounts();
  }, []);

  return (
    <ViewAllFieldTypesComponent
      loading={loading}
      count={count}
      onBack={() => router.back()}
    />
  );
};

export default ViewAllFieldTypesContainer;