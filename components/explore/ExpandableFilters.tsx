import { Carousel, TestimonialCard, iTestimonial } from '@/components/ui/retro-testimonial';
import { CATEGORIES } from '@/constants/categories';
import { useRouter } from 'next/navigation';

interface ExpandableFiltersProps {
    activeCategory: string;
    setActiveCategory: (category: string) => void;
}

export default function ExpandableFilters({ activeCategory, setActiveCategory }: ExpandableFiltersProps) {
    const router = useRouter();

    const handleSelect = (categoryId: string) => {
        if (categoryId === 'live_fest_movies') {
            router.push('/explore/events');
            return;
        }
        setActiveCategory(categoryId);
    };

    const cards = CATEGORIES.map((category, index) => {
        const testimonial: iTestimonial = {
            name: category.name,
            designation: category.designation,
            description: category.description,
            profileImage: category.icon,
        };

        return (
            <TestimonialCard
                key={category.id}
                testimonial={testimonial}
                index={index}
                backgroundImage={category.image}
                onSelect={() => handleSelect(category.id)}
            />
        );
    });

    return (
        <div className="w-full py-8 hidden md:block">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {cards}
            </div>
        </div>
    );
}
