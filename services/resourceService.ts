import { supabase } from '@/lib/supabaseClient';
import { Category, Resource } from '@/types';

type ResourceTagLink = {
    resource_id: string;
    category_id: number;
};

function isMissingResourceTagsTable(error: { code?: string; message: string }) {
    return error.code === 'PGRST205' ||
        error.code === '42P01' ||
        error.message.includes("Could not find the table 'public.resource_categories'");
}

async function attachResourceTags(resources: Resource[]) {
    if (resources.length === 0) {
        return { data: resources, error: null };
    }

    const resourceIds = resources.map((resource) => resource.id);
    const { data: links, error: linksError } = await supabase
        .from('resource_categories')
        .select('resource_id, category_id')
        .in('resource_id', resourceIds);

    let resourceTagLinks: ResourceTagLink[];
    if (linksError) {
        if (isMissingResourceTagsTable(linksError)) {
            console.warn(
                'Multi-tag support is not configured in Supabase yet. Showing each resource with its original category. Run the migration in README.md to enable multiple tags.',
            );
            resourceTagLinks = resources.map((resource) => ({
                resource_id: resource.id,
                category_id: resource.category_id,
            }));
        } else {
            console.error('Error fetching resource tags:', linksError.message);
            return { data: null, error: linksError };
        }
    } else {
        resourceTagLinks = links as ResourceTagLink[];
    }

    const categoryIds = [...new Set([
        ...resourceTagLinks.map((link) => link.category_id),
        ...resources.map((resource) => resource.category_id),
    ])];
    const { data: categories, error: categoriesError } = categoryIds.length
        ? await supabase
            .from('categories')
            .select('id, name, code')
            .in('id', categoryIds)
        : { data: [], error: null };

    if (categoriesError) {
        console.error('Error fetching resource tag names:', categoriesError.message);
        return { data: null, error: categoriesError };
    }

    const categoryById = new Map(
        (categories as Category[]).map((category) => [category.id, category]),
    );
    const tagsByResourceId = new Map<string, Resource['resource_categories']>();

    for (const resource of resources) {
        const resourceTags = tagsByResourceId.get(resource.id) ?? [];
        if (!resourceTags.some((tag) => tag.category_id === resource.category_id)) {
            resourceTags.push({
                category_id: resource.category_id,
                category: categoryById.get(resource.category_id),
            });
        }
        tagsByResourceId.set(resource.id, resourceTags);
    }

    for (const link of resourceTagLinks) {
        const resourceTags = tagsByResourceId.get(link.resource_id) ?? [];
        if (!resourceTags.some((tag) => tag.category_id === link.category_id)) {
            resourceTags.push({
                category_id: link.category_id,
                category: categoryById.get(link.category_id),
            });
        }
        tagsByResourceId.set(link.resource_id, resourceTags);
    }

    return {
        data: resources.map((resource) => ({
            ...resource,
            categories: categoryById.get(resource.category_id),
            resource_categories: tagsByResourceId.get(resource.id) ?? [],
        })),
        error: null,
    };
}

// fetch all resources along with their associated
//category meta data from the database and 
//order them by creation date in descending order
export async function getResources() {
    const { data, error } = await supabase
        .from('resources')
        .select('*')
        .order('created_at', {ascending: false});

    if (error){
        console.error('Error fetching resources:', error.message);
        return {data: null, error};
    }

    return attachResourceTags(data as Resource[]);
}

export async function getCategory(categoryId: number) {
    const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('id', categoryId)
        .maybeSingle();

    if (error) {
        console.error('Error fetching category:', error.message);
        return { data: null, error };
    }

    return { data: data as Category | null, error: null };
}

export async function getOrCreateCategory(categoryName: string) {
    const name = categoryName.trim().replace(/^#+/, '').replace(/\s+/g, ' ');

    if (!name) {
        return {
            data: null,
            error: new Error('Please enter a category tag.'),
        };
    }

    const { data: categories, error: lookupError } = await supabase
        .from('categories')
        .select('id, name, code');

    if (lookupError) {
        console.error('Error checking category tags:', lookupError.message);
        return { data: null, error: lookupError };
    }

    const existingCategory = (categories as Category[]).find(
        (category) => category.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase(),
    );

    if (existingCategory) {
        return { data: existingCategory, error: null };
    }

    const codeBase = name
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 24)
        .toUpperCase() || 'TOPIC';
    const code = `${codeBase}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    const { data, error } = await supabase
        .from('categories')
        .insert({ name, code })
        .select('id, name, code')
        .single();

    if (error) {
        console.error('Error creating category tag:', error.message);
        if (error.code === '42501') {
            return {
                data: null,
                error: new Error(
                    'Supabase blocked creating this tag. Enable anonymous sign-ins and run the "Guest users can add category tags" policy from README.md in the Supabase SQL Editor.',
                ),
            };
        }
        return { data: null, error };
    }

    return { data: data as Category, error: null };
}

export async function getResourcesByCategory(categoryId: number) {
    const { data: links, error: linksError } = await supabase
        .from('resource_categories')
        .select('resource_id')
        .eq('category_id', categoryId);

    if (linksError) {
        if (isMissingResourceTagsTable(linksError)) {
            console.warn(
                'Multi-tag support is not configured in Supabase yet. Showing resources with their original category. Run the migration in README.md to enable multiple tags.',
            );
            const { data, error } = await supabase
                .from('resources')
                .select('*')
                .eq('category_id', categoryId)
                .order('created_at', { ascending: false });

            if (error) {
                console.error('Error fetching category resources:', error.message);
                return { data: null, error };
            }

            return attachResourceTags(data as Resource[]);
        }

        console.error('Error fetching category resource links:', linksError.message);
        return { data: null, error: linksError };
    }

    const resourceIds = links.map((link) => link.resource_id);
    if (resourceIds.length === 0) {
        return { data: [] as Resource[], error: null };
    }

    const { data, error } = await supabase
        .from('resources')
        .select('*')
        .in('id', resourceIds)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching category resources:', error.message);
        return { data: null, error };
    }

    return attachResourceTags(data as Resource[]);
}
// search resources by matcing keywoeds in the title(case insensitive)

export async function searchResources(searchQuery: string){
    const { data, error} = await supabase
        .from('resources')
        .select('*')
        .ilike('title', `%${searchQuery}%`)
        .order('created_at', {ascending: false});

        if (error){
            console.error('Error searching resources:', error.message);
            return {data:null ,error};

        }
        return attachResourceTags(data as Resource[]);
        
}
// upload raw file to supabase storage bucket and store metadata record in database
// the function takes in a file, title, description, categoryId and userId as parameters
// returns the uploaded resource data or an error if the upload fails
export async function uploadResource({
    file,
    title,
    description,
    categoryIds,
    userId,
    onStatusUpdate,
}:{
    file: File;
    title: string;
    description: string;
    categoryIds: number[];
    userId: string;
    onStatusUpdate?: (status: string) => void;
}){
    const { error: tagsTableError } = await supabase
        .from('resource_categories')
        .select('resource_id')
        .limit(0);

    if (tagsTableError && isMissingResourceTagsTable(tagsTableError)) {
        return {
            data: null,
            error: new Error(
                'Multi-tag support is not set up in Supabase yet. Run the "Enable multiple tags per resource" SQL migration from README.md, then try again.',
            ),
        };
    }

    if (tagsTableError) {
        console.error('Error checking resource tag setup:', tagsTableError.message);
        return { data: null, error: tagsTableError };
    }

    const rawExt = file.name.split('.').pop() || 'file';
    const fileExt = rawExt.replace(/[^a-zA-Z0-9]/g, '').toLowerCase(); // sanitize the file extension



    //generate a unique file name using the current timestamp and a random string
    //to avoid same name collisions in the supabase storage bucket
    
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2,7)}.${fileExt}`;
    const filePath = `documents/${fileName}`;
// status update to indicate that the file upload process has started
    onStatusUpdate?.('Uploading file to storage...');


    //uploads physical file to subapase storage bucket
    const {error: uploadError} = await supabase.storage
        .from('academic-files')
        .upload(filePath, file);

    if (uploadError){
        console.error('Storagem upload error:', uploadError.message);
        return { data: null, error: uploadError};
        
    }
    //status update to indicate that the file has been uploaded and
    //  the next step is to save metadata to the database
    onStatusUpdate?.('File uploaded. Saving metadata to database...');
    //get the public download url for file
    const {data: urlData} = supabase.storage
        .from('academic-files')
        .getPublicUrl(filePath);

    const publicUrl = urlData.publicUrl;

    //save record matadata to the resource table
    const {data: resources, error: dbError} = await supabase
        .from('resources')
        .insert([
            {
                title,
                description,
                file_url: publicUrl,
                file_type: fileExt,
                category_id: categoryIds[0],
                user_id: userId,


            },
        ])
        .select('id')
        .single();


    if (dbError){
        console.error('Database Inser Error:', dbError.message);
        return{ data: null, error: dbError};

    }

    const { error: tagsError } = await supabase
        .from('resource_categories')
        .insert(
            categoryIds.map((categoryId) => ({
                resource_id: resources.id,
                category_id: categoryId,
            })),
        );

    if (tagsError) {
        console.error('Resource tag association error:', tagsError.message);
        return { data: null, error: tagsError };
    }

    return { data: resources, error: null }


}
