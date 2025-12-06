import { supabase } from './config';

/**
 * Generic function to create a document
 */
export const createDocument = async (
    tableName: string,
    data: any
): Promise<any> => {
    try {
        const { data: result, error } = await supabase
            .from(tableName)
            .insert(data)
            .select()
            .single();

        if (error) throw error;
        return result;
    } catch (error: any) {
        throw new Error(`Failed to create document: ${error.message}`);
    }
};

/**
 * Generic function to get a document by ID
 */
export const getDocument = async (
    tableName: string,
    id: string
): Promise<any | null> => {
    try {
        const { data, error } = await supabase
            .from(tableName)
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    } catch (error: any) {
        throw new Error(`Failed to get document: ${error.message}`);
    }
};

/**
 * Generic function to update a document
 */
export const updateDocument = async (
    tableName: string,
    id: string,
    updates: any
): Promise<void> => {
    try {
        const { error } = await supabase
            .from(tableName)
            .update(updates)
            .eq('id', id);

        if (error) throw error;
    } catch (error: any) {
        throw new Error(`Failed to update document: ${error.message}`);
    }
};

/**
 * Generic function to delete a document
 */
export const deleteDocument = async (
    tableName: string,
    id: string
): Promise<void> => {
    try {
        const { error } = await supabase
            .from(tableName)
            .delete()
            .eq('id', id);

        if (error) throw error;
    } catch (error: any) {
        throw new Error(`Failed to delete document: ${error.message}`);
    }
};

/**
 * Generic function to query documents
 */
export const queryDocuments = async (
    tableName: string,
    filters?: { column: string; value: any }[],
    orderBy?: { column: string; ascending?: boolean },
    limitCount?: number
): Promise<any[]> => {
    try {
        let query = supabase.from(tableName).select('*');

        // Apply filters
        if (filters) {
            filters.forEach(filter => {
                query = query.eq(filter.column, filter.value);
            });
        }

        // Apply ordering
        if (orderBy) {
            query = query.order(orderBy.column, { ascending: orderBy.ascending ?? true });
        }

        // Apply limit
        if (limitCount) {
            query = query.limit(limitCount);
        }

        const { data, error } = await query;

        if (error) throw error;
        return data || [];
    } catch (error: any) {
        throw new Error(`Failed to query documents: ${error.message}`);
    }
};

/**
 * Get all documents from a table
 */
export const getAllDocuments = async (tableName: string): Promise<any[]> => {
    try {
        const { data, error } = await supabase
            .from(tableName)
            .select('*');

        if (error) throw error;
        return data || [];
    } catch (error: any) {
        throw new Error(`Failed to get all documents: ${error.message}`);
    }
};
